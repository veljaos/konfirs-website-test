import fs from 'node:fs';
import path from 'node:path';
import Ajv2019 from 'ajv/dist/2019';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import { buildCredential } from '../credential';

/**
 * The badge, read by the specification's own schema.
 *
 * `schema/ob-3.0-achievementcredential.json` is the file 1EdTech publishes,
 * vendored byte for byte so that this is a check against the real thing and
 * not against our reading of it. It is not reformatted, which is why the
 * folder is left out of the formatter.
 *
 *   https://purl.imsglobal.org/spec/ob/v3p0/schema/json/
 *     ob_v3p0_achievementcredential_schema.json
 */

const schema: Record<string, unknown> = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../schema/ob-3.0-achievementcredential.json'), 'utf8'),
) as Record<string, unknown>;

const ajv = new Ajv2019({ strict: false, allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);

const input = {
  origin: 'https://akademija.konfirs.com',
  number: 'KA-C86A-K842-06FX-4VTR',
  holderName: 'Jelena Marković',
  holderEmail: 'jelena@example.com',
  courseTitle: 'Čitanje bilansa za vlasnike',
  courseSlug: 'citanje-bilansa-za-vlasnike',
  courseDescription: 'Obuka Konfirs Akademije u trajanju od 3 časa.',
  completedOn: '2026-12-10',
  statusIndex: 94_567,
};

function problems(credential: Record<string, unknown>): string[] {
  validate(credential);
  return (validate.errors ?? []).map(
    (error) => `${error.instancePath || '/'} ${error.message ?? ''}`,
  );
}

describe('the badge against the published schema', () => {
  it('is an AchievementCredential the specification recognises', () => {
    expect(problems(buildCredential(input, 'a-fixed-salt'))).toEqual([]);
  });

  it('is still one in every language, and with a picture', () => {
    for (const lang of ['sr-Latn', 'sr-Cyrl', 'en'] as const) {
      const credential = buildCredential(
        { ...input, lang, badgeImage: 'https://akademija.konfirs.com/media/bedz.png' },
        'a-fixed-salt',
      );
      expect(problems(credential)).toEqual([]);
    }
  });

  it('refuses a credential with the achievement taken out of it', () => {
    const credential = buildCredential(input, 'a-fixed-salt');
    const subject = credential.credentialSubject as Record<string, unknown>;
    delete subject.achievement;
    expect(problems(credential).length).toBeGreaterThan(0);
  });
});
