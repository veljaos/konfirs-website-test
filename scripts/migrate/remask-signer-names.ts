import type { Payload } from 'payload';
import { maskPersonal, personName } from '../../src/lib/academy/documents/personal';

/**
 * One-time: re-read every value that came off a signing certificate.
 *
 * The mask used to match exactly thirteen digits, which is what a JMBG is.
 * eUprava's own certificates write sixteen, the personal number with three
 * more after it, in the common name and again behind `CA:RS-` in the serial,
 * so neither matched and both were stored whole. One of them, the common
 * name, is printed on the public verification page.
 *
 * The mask now takes any run of thirteen digits or more. This walks what is
 * already stored and runs it through again, and takes the digits out of the
 * signer's name as well, so that what is left is a name and nothing else.
 *
 * It is safe to run twice: a value with no digits in it is not changed.
 */
export async function remaskSignerNames(payload: Payload): Promise<void> {
  const found = await payload.find({
    collection: 'certificates',
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });

  let touched = 0;
  for (const row of found.docs as unknown as Record<string, unknown>[]) {
    const versions = Array.isArray(row.versions) ? (row.versions as Record<string, unknown>[]) : [];
    if (versions.length === 0) continue;

    let changed = false;
    const next = versions.map((version) => {
      const before = {
        signerName: version.signerName ?? null,
        signerSerial: version.signerSerial ?? null,
        signerIssuer: version.signerIssuer ?? null,
        signatureSummary: version.signatureSummary ?? null,
      };
      const after = {
        signerName: personName(typeof before.signerName === 'string' ? before.signerName : null),
        signerSerial: maskPersonal(
          typeof before.signerSerial === 'string' ? before.signerSerial : null,
        ),
        signerIssuer: maskPersonal(
          typeof before.signerIssuer === 'string' ? before.signerIssuer : null,
        ),
        signatureSummary: maskPersonal(
          typeof before.signatureSummary === 'string' ? before.signatureSummary : null,
        ),
      };
      for (const key of Object.keys(after) as (keyof typeof after)[]) {
        if (after[key] !== before[key]) changed = true;
      }
      return { ...version, ...after };
    });

    if (!changed) continue;
    await payload.update({
      collection: 'certificates',
      id: row.id as number,
      data: { versions: next as never },
      overrideAccess: true,
    });
    touched += 1;
  }

  console.log(
    touched === 0
      ? '  Nijedan sertifikat nije nosio nemaskiran broj.'
      : `  Prepravljeno sertifikata: ${touched}.`,
  );
}
