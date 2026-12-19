import type { Payload } from 'payload';
import { upsert } from './helpers';

/**
 * The programs that exist today, as placeholders with no files.
 *
 * Liro Bridge is the signing helper that runs on a desktop; Liro Folio is
 * the engine that draws the documents. Neither has a published build here
 * yet, and nothing in this file touches either repository. Veljko adds the
 * real releases in the admin, where the server works out each file's size
 * and SHA-256 itself.
 */
export async function seedPrograms(payload: Payload): Promise<void> {
  await upsert(
    payload,
    'programs',
    { slug: { equals: 'liro-bridge' } },
    {
      name: 'Liro Bridge',
      slug: 'liro-bridge',
      brand: 'liro',
      summary:
        'Program za računar koji povezuje Liro Business Apps sa čitačem kartice, pa se dokument potpisuje kvalifikovanim elektronskim potpisom bez prepisivanja fajlova.',
      licenceKind: 'free',
      requirements:
        '[PLACEHOLDER] Veljko upisuje koje verzije Windowsa i macOS-a su podržane i koji čitači kartica rade.',
      _status: 'published',
      order: 1,
    },
  );

  await upsert(
    payload,
    'programs',
    { slug: { equals: 'liro-folio' } },
    {
      name: 'Liro Folio',
      slug: 'liro-folio',
      brand: 'liro',
      summary:
        'Program koji crta dokumente: predračune, račune, potvrde i izjave, iz opisa dokumenta u PDF koji ima pravnu težinu.',
      licenceKind: 'commercial',
      requirements: '[PLACEHOLDER] Veljko upisuje šta je potrebno za pokretanje.',
      _status: 'published',
      order: 2,
    },
  );

  /*
   * kPDV is a program Veljko has decided on and not yet described. It is
   * written down so it is not forgotten, and it stays unpublished: the
   * summary is a note to himself, and a visitor would have nothing to
   * download. The name is spelled kPDV, as he writes it.
   */
  await upsert(
    payload,
    'programs',
    { slug: { equals: 'kpdv' } },
    {
      name: 'kPDV',
      slug: 'kpdv',
      brand: 'konfirs',
      summary: '[PLACEHOLDER] Veljko piše šta kPDV radi, u dve rečenice.',
      licenceKind: 'free',
      requirements: '[PLACEHOLDER] Veljko upisuje šta je potrebno za pokretanje.',
      _status: 'draft',
      order: 3,
    },
  );
}
