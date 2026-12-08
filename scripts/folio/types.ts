import { listTypes, typeExample, typeSchema } from '../../src/lib/documents/engine';

/**
 * `pnpm folio:types` — print the document engine's catalogue.
 *
 * A type key is never invented: it is read from here and typed into the
 * `documents` row in the admin. With a key as an argument the type's schema
 * and example are printed too, which is what to read before writing the
 * body of a document.
 *
 *   pnpm folio:types
 *   pnpm folio:types act.decision
 *
 * It needs LIRO_FOLIO_URL and LIRO_FOLIO_API_KEY, and a running service.
 */

const key = process.argv[2];

try {
  if (key) {
    console.log(`=== ${key} schema ===`);
    console.log(JSON.stringify(await typeSchema(key), null, 2));
    console.log(`\n=== ${key} example ===`);
    console.log(JSON.stringify(await typeExample(key), null, 2));
  } else {
    const types = await listTypes();
    console.log(`${String(types.length)} document types\n`);
    for (const type of types) {
      console.log(`${type.key.padEnd(34)} ${type.description ?? ''}`);
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  console.error(
    '\nThe engine answers only with LIRO_FOLIO_URL and LIRO_FOLIO_API_KEY set and the\n' +
      'service running. It also needs its licence before it will render anything.',
  );
  process.exit(1);
}
