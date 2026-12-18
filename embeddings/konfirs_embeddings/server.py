"""The embedding worker.

One endpoint, one job: text in, vectors out. It runs on the same server as
everything else, so a visitor's question never leaves Konfirs and there is
no bill per query.

    EMBEDDING_API_KEYS=key1,key2 EMBEDDING_MODEL_DIR=/srv/models/bge-m3 \
      python konfirs_embeddings/server.py

`POST /v1/embed` takes `{"texts": ["..."], "kind": "passage" | "query"}` and
answers `{"vectors": [[...]], "dimensions": 1024}`. `GET /healthz` says
whether the model is loaded and how much memory it is holding, which is what
the capacity note in the report is measured from.
"""

from __future__ import annotations

import json
import os
import resource
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from konfirs_embeddings.model import DIMENSIONS, embed, load, source  # noqa: E402

#: Keys that may call this worker. Empty means it refuses every request: a
#: worker reachable without a key is a worker anybody can spend CPU on.
KEYS = {key.strip() for key in os.environ.get("EMBEDDING_API_KEYS", "").split(",") if key.strip()}

#: The most texts one request may carry.
BATCH = int(os.environ.get("EMBEDDING_BATCH", "32"))


def peak_memory_mb() -> float:
    """The high-water mark of this process, in megabytes."""
    usage = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    # Linux reports kilobytes, macOS bytes.
    return usage / 1024 if sys.platform != "darwin" else usage / (1024 * 1024)


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args: object) -> None:  # noqa: D102
        return

    def _send(self, status: int, body: dict[str, object]) -> None:
        raw = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:  # noqa: N802
        if self.path != "/healthz":
            self._send(404, {"error": "not found"})
            return
        self._send(
            200,
            {
                "ok": True,
                "model": source(),
                "dimensions": DIMENSIONS,
                "loaded": True,
                "peakMemoryMb": round(peak_memory_mb(), 1),
            },
        )

    def do_POST(self) -> None:  # noqa: N802
        if self.path != "/v1/embed":
            self._send(404, {"error": "not found"})
            return

        key = (self.headers.get("authorization") or "").removeprefix("Bearer ").strip()
        if not KEYS or key not in KEYS:
            self._send(401, {"error": "unauthorised"})
            return

        length = int(self.headers.get("content-length") or 0)
        try:
            payload = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            self._send(400, {"error": "the body is not JSON"})
            return

        texts = payload.get("texts")
        if not isinstance(texts, list) or not all(isinstance(one, str) for one in texts):
            self._send(400, {"error": "texts must be a list of strings"})
            return
        if len(texts) > BATCH:
            self._send(400, {"error": f"at most {BATCH} texts in one request"})
            return

        started = time.monotonic()
        try:
            vectors = embed(texts)
        except Exception as error:  # noqa: BLE001
            self._send(500, {"error": str(error)})
            return

        self._send(
            200,
            {
                "vectors": vectors,
                "dimensions": DIMENSIONS,
                "millis": round((time.monotonic() - started) * 1000),
                "peakMemoryMb": round(peak_memory_mb(), 1),
            },
        )


def in_container() -> bool:
    """Whether this process is inside a container.

    Docker leaves a marker file at the root; cgroup v2 names the scope.
    Either is enough, and neither is a configuration anybody has to set.
    """
    if os.path.exists("/.dockerenv"):
        return True
    try:
        with open("/proc/1/cgroup", encoding="utf-8") as handle:
            return "docker" in handle.read() or "containerd" in handle.read()
    except OSError:
        return False


def main() -> None:
    if not KEYS:
        raise SystemExit("EMBEDDING_API_KEYS is empty: the worker would refuse every request.")

    print(f"Loading {source()} ...", flush=True)
    started = time.monotonic()
    load()
    print(
        f"Loaded in {time.monotonic() - started:.1f}s, "
        f"holding {peak_memory_mb():.0f} MB.",
        flush=True,
    )

    port = int(os.environ.get("PORT", "8084"))
    # Loopback on a laptop, every address inside a container: a worker that
    # binds only to 127.0.0.1 in its own network namespace is a worker
    # nothing can reach, which is how the first image was built.
    host = os.environ.get("EMBEDDING_HOST") or ("0.0.0.0" if in_container() else "127.0.0.1")  # noqa: S104
    server = ThreadingHTTPServer((host, port), Handler)
    print(f"Listening on {host}:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
