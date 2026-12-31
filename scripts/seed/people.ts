import type { Payload } from 'payload';
import { isUnread } from '../../src/lib/blocks/placeholders';
import { LJILJANA, SMILJA, VELJKO } from '../../src/lib/people';
import { upsert } from './helpers';

/**
 * The three people, as Veljko wrote them: the same length, the same order
 * of information. The English of each text is in `english/table.json`.
 */
const ACADEMY = 'Beogradska akademija poslovnih i umetničkih strukovnih studija';

export const PEOPLE = [
  {
    key: 'veljko',
    name: VELJKO.name,
    title: VELJKO.accountant,
    answerTitle: VELJKO.consultant,
    email: VELJKO.email,
    licenses: [{ name: 'Ovlašćeni računovođa', number: VELJKO.membership }],
    bio: 'Strukovni master ekonomista. Računovodstvom se bavi još od srednje škole, a Konfirs je osnovao 2024. godine. Vodi poslovno savetovanje, analize i programe koje razvijamo. Van posla najviše voli planinu, kajak i boravak u prirodi.',
    qualifications: [
      { name: 'Strukovni master ekonomista', issuer: ACADEMY, year: 2025 },
      { name: 'Strukovni menadžer', issuer: ACADEMY, year: 2023 },
      {
        name: 'Ovlašćeni računovođa',
        issuer: 'Savez računovođa i revizora Srbije',
        year: 2026,
      },
      {
        name: 'Licenca za obavljanje poslova ovlašćenog lica',
        issuer: 'Uprava za sprečavanje pranja novca',
        year: 2022,
      },
      {
        name: 'Stručni ispit o praktičnoj osposobljenosti za poslove bezbednosti i zdravlja na radu',
        issuer: 'Uprava za bezbednost i zdravlje na radu',
        year: 2024,
      },
    ],
  },
  {
    key: 'ljiljana',
    name: LJILJANA.name,
    title: LJILJANA.title,
    // A membership and not a licence: that is what the number is.
    licenses: [{ name: 'Savez računovođa i revizora Srbije', number: LJILJANA.membership }],
    bio: 'Strukovni menadžer. U računovodstvu radi od svoje dvadesete godine, duže od trideset godina. Kao glavni računovođa odgovara za knjige i završne račune naših klijenata. Van posla najviše voli da putuje.',
    qualifications: [{ name: 'Strukovni menadžer' }],
  },
  {
    key: 'smilja',
    name: SMILJA.name,
    title: SMILJA.title,
    bio: 'Ekonomski tehničar, a sada studira računovodstvo i reviziju. Pre Konfirsa je radila računovodstvene poslove u nekoliko firmi. Kao knjigovođa vodi svakodnevno knjiženje. Van posla najviše voli druženje, izlaske i društvene igre.',
    qualifications: [{ name: 'Ekonomski tehničar' }],
  },
];

export async function seedPeople(payload: Payload): Promise<Record<string, string | number>> {
  const ids: Record<string, string | number> = {};
  for (const { key, ...person } of PEOPLE) {
    const { id } = await upsert(
      payload,
      'authors',
      { name: { equals: person.name } },
      person as never,
    );
    ids[key] = id;
  }
  return ids;
}

/** The same, on a site that already has them: only what nobody has written. */
export async function fillPeople(payload: Payload): Promise<void> {
  await seedPeople(payload);
  const { docs } = await payload.find({
    collection: 'authors',
    where: { name: { in: PEOPLE.map((one) => one.name) } },
    locale: 'sr',
    depth: 0,
    limit: 10,
    overrideAccess: true,
  });
  for (const row of docs) {
    const ours = PEOPLE.find((one) => one.name === row.name)!;
    const data: Record<string, unknown> = {};
    if (!row.bio?.trim() || isUnread(row.bio)) data.bio = ours.bio;
    if (!row.qualifications?.length) data.qualifications = ours.qualifications;
    if (row.name === LJILJANA.name) {
      if (/ovlašćen/i.test(row.title ?? '')) data.title = ours.title;
      if (row.licenses?.some((one) => /ovlašćen/i.test(one.name))) data.licenses = ours.licenses;
    }
    if (Object.keys(data).length === 0) continue;
    await payload.update({
      collection: 'authors',
      id: row.id,
      locale: 'sr',
      data: data as never,
      overrideAccess: true,
    });
    console.log(`  ${row.name}: ${Object.keys(data).join(', ')}`);
  }
}
