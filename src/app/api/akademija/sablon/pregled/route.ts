import { currentViewer } from '@/lib/auth/viewer';
import QRCode from 'qrcode';
import { builtInTemplate, renderDocument } from '@/lib/academy/documents/render';

/**
 * "Pregled sa primerom podataka": draw a template with made-up data, now.
 *
 * It is how a template is edited at all. Typst reports a mistake with the
 * line it is on, and that message comes straight back to the editor rather
 * than being swallowed, because the person reading it is the person who can
 * fix it.
 *
 * The sample data is obviously a sample. Nobody's real name goes through
 * here, and the number is one that cannot exist.
 */
const SAMPLE = {
  number: 'KA-0000-000000',
  holderName: 'Ime Prezime',
  trainingTitle: 'Naziv obuke',
  kindWord: 'obuci',
  hours: 8,
  finishedOn: '1. januar 2027.',
  score: 88,
  topics: ['Prva tema', 'Druga tema', 'Treća tema'],
  issuerAddress: 'Timočka 22, 11118 Beograd',
  issuerPib: '114457216',
  issuerMb: '22026429',
  signatureName: 'Veljko Stanojević',
  signatureTitle: 'ovlašćeni računovođa',
  verifyUrl: 'akademija.konfirs.com/provera/KA-0000-000000',
  qr: 'qr.svg',
};

export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  const staff = viewer?.roles.some((role) => role === 'admin' || role === 'editor') ?? false;
  if (!staff) return new Response('Not found', { status: 404 });

  const body = (await request.json().catch(() => null)) as {
    source?: unknown;
    kind?: unknown;
    accent?: unknown;
  } | null;

  const kind = body?.kind === 'potvrda' ? 'potvrda' : 'sertifikat';
  const source =
    typeof body?.source === 'string' && body.source.trim()
      ? body.source
      : await builtInTemplate(kind);

  const qr = Buffer.from(
    await QRCode.toString(`https://${SAMPLE.verifyUrl}`, { type: 'svg', margin: 0 }),
    'utf8',
  );

  const rendered = await renderDocument({
    source,
    standard: kind === 'potvrda' ? 'a-2b' : null,
    files: { 'qr.svg': qr },
    data: { ...SAMPLE, ...(typeof body?.accent === 'string' ? { accent: body.accent } : {}) },
  });

  if (!rendered.ok) {
    return Response.json(
      {
        ok: false,
        error:
          rendered.reason === 'not-configured'
            ? 'The document engine is not configured (AKADEMIJA_TYPST_URL).'
            : (rendered.detail ?? rendered.reason),
      },
      { status: 422 },
    );
  }

  return new Response(new Uint8Array(rendered.pdf), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': 'inline; filename="pregled.pdf"',
      'cache-control': 'private, no-store',
    },
  });
}
