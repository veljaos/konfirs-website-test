import type { Payload } from 'payload';
import { KPDV_SUMMARY } from './drafts';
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
      state: 'preparing',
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
      state: 'available',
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

  // Spelled kPDV, as Veljko writes it. Still being made, as is Liro Bridge.
  await upsert(
    payload,
    'programs',
    { slug: { equals: 'kpdv' } },
    {
      name: 'kPDV',
      state: 'preparing',
      slug: 'kpdv',
      brand: 'konfirs',
      summary: KPDV_SUMMARY,
      licenceKind: 'commercial',
      requirements: '[PLACEHOLDER] Veljko upisuje šta je potrebno za pokretanje.',
      _status: 'published',
      order: 3,
    },
  );

  await englishSummaries(payload);
}

const IN_ENGLISH: Record<string, string> = {
  'liro-bridge':
    'A program for your computer that connects Liro Business Apps to your card reader, so a document is signed with a qualified electronic signature without copying files around.',
  'liro-folio':
    'The program that draws documents: pro formas, invoices, certificates and statements, from a description of the document to a PDF that carries legal weight.',
  kpdv: 'kPDV checks your VAT and withholding tax from SEF data before you file the return. It runs on your own computer, so the data does not leave your company.',
};

/** The English summary, where nobody has written one. */
export async function englishSummaries(payload: Payload): Promise<void> {
  for (const [slug, summary] of Object.entries(IN_ENGLISH)) {
    const { docs } = await payload.find({
      collection: 'programs',
      where: { slug: { equals: slug } },
      locale: 'en',
      fallbackLocale: false as never,
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const found = docs[0] as { id: number; summary?: string | null } | undefined;
    if (!found || found.summary) continue;
    await payload.update({
      collection: 'programs',
      id: found.id,
      locale: 'en',
      data: { summary },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  }
}
