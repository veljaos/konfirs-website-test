"""The rendering worker: one Chrome, kept warm, behind one route.

The site asks for a document over HTTP and gets a PDF back. It runs as its
own container because the thing that draws these documents is Python and
Chrome, and a port of the drawing code to another language would drift from
the design Veljko approved.

  POST /render   {"kind": "...", "lang": "...", "data": {...}, "png": false}
  GET  /health

The key goes in the Authorization header, as `Bearer <key>`, and is read from
AKADEMIJA_DOCUMENTS_API_KEYS (several, separated by commas, so one can be
rotated without downtime).
"""

import base64
import json
import os
import queue
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import documents  # noqa: E402
import embed  # noqa: E402
import render as render_module  # noqa: E402
import signing  # noqa: E402

# A signed PDF with its DSS and time stamp runs to a few megabytes.
MAX_BODY = 24 << 20

# Playwright's synchronous API belongs to the thread that made it, and the
# server answers each request on a thread of its own. So Chrome lives on one
# thread here, and every render is posted to it and waited for. One Chrome is
# plenty for the number of documents an academy issues.
_jobs = queue.Queue()
_drawing = threading.Thread(target=lambda: _draw_forever(), daemon=True)


def keys():
    raw = os.environ.get("AKADEMIJA_DOCUMENTS_API_KEYS", "")
    return {key.strip() for key in raw.split(",") if key.strip()}


def _draw_forever():
    """The one thread that owns Chrome."""
    with render_module.browser() as chrome:
        while True:
            work, answer = _jobs.get()
            try:
                answer.put(("ok", work(chrome)))
            except Exception as error:  # noqa: BLE001 - handed to the caller
                answer.put(("error", error))


def on_chrome(work, timeout=120):
    """Run `work(chrome)` on that thread and wait for what it returns."""
    answer = queue.Queue(maxsize=1)
    _jobs.put((work, answer))
    state, value = answer.get(timeout=timeout)
    if state == "error":
        raise value
    return value


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):  # noqa: A002 - the stdlib's own name
        sys.stderr.write(f"documents {self.address_string()} {fmt % args}\n")

    def _send(self, status, body, kind="application/json"):
        raw = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(status)
        self.send_header("content-type", kind)
        self.send_header("content-length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):  # noqa: N802 - the stdlib's own name
        if self.path == "/health":
            self._send(200, {"ok": True})
            return
        self._send(404, {"error": "no such route"})

    def do_POST(self):  # noqa: N802 - the stdlib's own name
        if self.path not in ("/render", "/validate"):
            self._send(404, {"error": "no such route"})
            return

        allowed = keys()
        given = self.headers.get("authorization", "").removeprefix("Bearer ").strip()
        if not allowed or given not in allowed:
            self._send(401, {"error": "that key is not one of ours"})
            return

        length = int(self.headers.get("content-length") or 0)
        if length <= 0 or length > MAX_BODY:
            self._send(413, {"error": "the body is empty or too long"})
            return

        try:
            request = json.loads(self.rfile.read(length))
        except json.JSONDecodeError:
            self._send(400, {"error": "that is not JSON"})
            return

        if self.path == "/validate":
            self._validate(request)
            return
        if self.path == "/text":
            self._text(request)
            return
        if self.path == "/signer":
            self._signer(request)
            return
        if self.path == "/trust":
            self._send(200, {"store": signing.trust_store()})
            return

        kind = request.get("kind")
        lang = request.get("lang", "sr-Latn")
        data = request.get("data")
        if kind not in documents.KINDS or not isinstance(data, dict):
            self._send(400, {"error": "kind must be a document and data an object"})
            return

        try:
            out = on_chrome(
                lambda chrome: documents.build(
                    kind, lang, data, png=bool(request.get("png")), chrome=chrome
                )
            )
        except Exception as error:  # noqa: BLE001 - the caller gets the reason
            self.log_message("render failed: %s", error)
            self._send(500, {"error": f"the document could not be drawn: {error}"})
            return

        # Files that travel inside the PDF, put there before anybody signs it:
        # a signature covers the bytes of the file, so anything added after it
        # is either outside the signature or breaks it.
        try:
            files = []
            for one in request.get("attachments") or []:
                files.append(
                    {
                        "name": one.get("name"),
                        "data": base64.b64decode(one.get("data") or "", validate=True),
                    }
                )
            pdf = embed.attach(out["pdf"], files)
        except Exception as error:  # noqa: BLE001 - the caller gets the reason
            self.log_message("attaching failed: %s", error)
            self._send(400, {"error": f"the attachment could not be put in: {error}"})
            return

        answer = {"pdf": base64.b64encode(pdf).decode()}
        if out.get("png"):
            answer["png"] = base64.b64encode(out["png"]).decode()
        self._send(200, answer)


    def _validate(self, request):
        """Judge a signed PDF: `{pdf, unsigned?, expectSerial?, expectCommonName?}`."""
        try:
            pdf = base64.b64decode(request.get("pdf") or "", validate=True)
        except Exception:  # noqa: BLE001
            self._send(400, {"error": "pdf must be base64"})
            return
        unsigned = request.get("unsigned")
        try:
            unsigned_bytes = base64.b64decode(unsigned, validate=True) if unsigned else None
        except Exception:  # noqa: BLE001
            self._send(400, {"error": "unsigned must be base64"})
            return
        try:
            verdict = signing.validate(
                pdf,
                expect_serial=request.get("expectSerial") or None,
                expect_common_name=request.get("expectCommonName") or None,
                unsigned_bytes=unsigned_bytes,
                allowed_fingerprints=request.get("allowedFingerprints"),
            )
        except Exception as error:  # noqa: BLE001
            self.log_message("validation failed: %s", error)
            self._send(500, {"error": f"the signature could not be judged: {error}"})
            return
        self._send(200, verdict)

    def _text(self, request):
        """The words on every page: `{pdf}` in, `{pages: [...]}` out.

        The signed file is matched to its document by the number printed on
        it rather than by its name, because a name is whatever the last tool
        to touch the file decided. Reading the text is this worker's job: it
        has a PDF library and the application does not.
        """
        try:
            pdf = base64.b64decode(request.get("pdf") or "", validate=True)
        except Exception:  # noqa: BLE001
            self._send(400, {"error": "pdf must be base64"})
            return
        try:
            self._send(200, {"pages": signing.page_text(pdf)})
        except Exception as error:  # noqa: BLE001
            self._send(200, {"pages": [], "error": str(error)})

    def _signer(self, request):
        """Who signed this file: `{pdf}` in, the certificate's details out.

        For adding a signer to the allowed list. Nothing is judged; the
        point is to learn the fingerprint without anybody typing a subject
        line that carries a personal number.
        """
        try:
            pdf = base64.b64decode(request.get("pdf") or "", validate=True)
        except Exception:  # noqa: BLE001
            self._send(400, {"error": "pdf must be base64"})
            return
        self._send(200, signing.describe_signer(pdf))


def main():
    port = int(os.environ.get("PORT", "8082"))
    if not keys():
        print("AKADEMIJA_DOCUMENTS_API_KEYS is empty: nothing could call this.", file=sys.stderr)
        return 1
    _drawing.start()
    server = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    print(f"documents worker on {port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
