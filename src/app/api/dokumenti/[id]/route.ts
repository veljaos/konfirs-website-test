import { cookies, headers } from 'next/headers';
import { accessVerdict, isEditor, mayRead } from '@/lib/access';
import { currentViewer } from '@/lib/auth/viewer';
import {
  buildEnvelope,
  formSchema,
  questionsFor,
  readBody,
  readFields,
} from '@/lib/documents/envelope';
import { EngineError, engineConfigured, renderDocument } from '@/lib/documents/engine';
import {
  DEVICE_COOKIE,
  addressOf,
  allowanceFor,
  documentSettings,
  hashAddress,
  newDeviceKey,
  recordDocument,
} from '@/lib/documents/limit';
import { countDownload } from '@/lib/documents/count';
import { track } from '@/lib/events/track';
import { payloadClient } from '@/lib/payload/client';
import { isSiteKey, siteFromHost, type SiteKey } from '@/lib/site';

/**
 * A generated document: the visitor's answers in, a PDF out.
 *
 * Nothing is stored. The answers are used to draw the file and are gone
 * when the response ends; only the fact that a document was made is
 * recorded, with its slug, as a download is.
 *
 * The same access rule as the uploaded files: a document marked `email` or
 * `subscription` is refused here as well as behind the page, so the route
 * cannot be used to go round the page. The free limit is enforced here too,
 * and for the same reason: a limit that only the page knows about is a
 * limit anybody can skip by posting the form themselves.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) return plain(400, 'Bad id');

  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));
  const viewer = await currentViewer();
  const payload = await payloadClient();

  const row = (await payload
    .findByID({ collection: 'documents', id: numericId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!row || !mayRead(viewer, row)) return plain(404, 'Not found');

  const type = String(row.engineType ?? '').trim();
  if (!type) return plain(404, 'Not a generated document');

  const verdict = accessVerdict(viewer, row as { access?: 'public' | 'email' | 'subscription' });
  if (!verdict.allowed) {
    return plain(verdict.reason === 'login-required' ? 401 : 402, verdict.reason);
  }

  if (!engineConfigured()) {
    // The engine is a service of its own and may not be running yet. The
    // page says so in Serbian; this is the machine-readable half.
    return plain(503, 'engine-not-configured');
  }

  const own = readFields(row.engineFields);
  const letterhead = row.engineLetterhead !== false;
  // The head of the document is asked for too, and it belongs to whoever is
  // making it: the document is their company's, not ours.
  const company = row.engineCompany === true;
  const fields = questionsFor({ fields: own, letterhead, company });
  const form = await request.formData();
  const typed: Record<string, string> = {};
  for (const field of fields) {
    const value = form.get(field.name);
    typed[field.name] = typeof value === 'string' ? value : '';
  }

  const parsed = formSchema(fields, typed).safeParse(typed);
  if (!parsed.success) {
    // Which answers, and why: the form marks each one and goes to the first.
    return Response.json(
      {
        fields: Object.fromEntries(
          parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        ),
      },
      { status: 422 },
    );
  }

  // How many are left. The device key is read here and written back on the
  // way out, so a visitor who arrives without one is counted from now on
  // rather than being given a fresh allowance on every request.
  const jar = await cookies();
  const deviceKey = jar.get(DEVICE_COOKIE)?.value ?? newDeviceKey();
  const ipHash = hashAddress(addressOf(headerList));
  const allowance = await allowanceFor(payload, { viewer, deviceKey, ipHash });
  if (!allowance.allowed) return plain(402, 'free-documents-spent');

  const settings = await documentSettings(payload);

  const envelope = buildEnvelope(
    {
      type,
      fields: own,
      body: readBody(row.engineBody),
      letterhead,
      company,
    },
    parsed.data,
    settings.footer,
  );

  let pdf: Uint8Array;
  try {
    ({ pdf } = await renderDocument(envelope));
  } catch (error) {
    // A visitor is never shown the engine's own words: they name fields and
    // codes that mean nothing outside it. The log carries the whole refusal.
    const detail =
      error instanceof EngineError
        ? `${error.code}${error.reason ? ` (${error.reason})` : ''}: ${error.message}`
        : error instanceof Error
          ? error.message
          : String(error);
    console.error(`liro-folio refused ${type} for document ${String(numericId)} — ${detail}`);
    return plain(error instanceof EngineError && error.retryable ? 503 : 502, 'engine-failed');
  }

  await countDownload(payload, numericId);

  await track({
    kind: 'document_downloaded',
    site: isSiteKey(String(row.site)) ? (String(row.site) as SiteKey) : site,
    path: `/api/dokumenti/${String(numericId)}`,
    meta: { document: String(row.slug ?? numericId), title: String(row.title ?? ''), generated: 1 },
    user: viewer ? { id: viewer.id, eventTrackingConsent: viewer.eventTrackingConsent } : null,
  });

  // The staff try the forms out. What they make is not somebody's free one,
  // and counted by the address of the office it would be everybody's there.
  if (!isEditor(viewer)) {
    await recordDocument(payload, { documentId: numericId, viewer, deviceKey, ipHash });
  }

  const filename = `${String(row.slug ?? 'dokument')}.pdf`;

  return new Response(pdf as BodyInit, {
    headers: {
      'content-type': 'application/pdf',
      'content-length': String(pdf.byteLength),
      'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
      // The device key, so the next document is counted against the same
      // visitor. It carries no information about them: it is a random value
      // whose only job is to be the same value twice.
      'set-cookie': `${DEVICE_COOKIE}=${deviceKey}; Path=/; Max-Age=${String(
        60 * 60 * 24 * 400,
      )}; SameSite=Lax; HttpOnly`,
    },
  });
}

function plain(status: number, body: string): Response {
  return new Response(body, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
