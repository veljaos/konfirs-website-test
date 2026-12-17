import type { Payload } from 'payload';

/**
 * One-time: Veljko's copy decisions from round 6, applied to a database that
 * was seeded before them.
 *
 * The seed only creates, so a changed sentence in the seed changes nothing
 * where it has already run. These are the sentences he gave word for word,
 * the headings he replaced, the two Akademija claims he dropped, and the
 * `[CENA]` placeholder, which a visitor should never have read.
 *
 * Safe to run twice: a sentence that is already the new one is not found.
 */

/** Whole strings replaced, wherever they are found. */
const SENTENCES: [string, string][] = [
  // C9: the odd sentence on Konsalting.
  [
    'Oblik firme je pitanje propisa. Zaliha i raspored su pitanje računa.',
    'Za pitanja iz propisa pišemo mišljenje. Za pitanja koja se rešavaju brojevima, tu je Konfirs Intelligence.',
  ],
  [
    'Za odluke koje se rešavaju modelom, a ne propisom, postoji Konfirs Intelligence: raspored ljudi, nivo zaliha, cena i elastičnost, isplativost ulaganja kroz scenarije. Tamo je i usluga u kojoj posao finansijskog direktora radimo mi.',
    'Raspored ljudi, nivo zaliha, cena i elastičnost, isplativost ulaganja kroz scenarije: to su pitanja koja se rešavaju modelom, a ne propisom. Tamo je i usluga u kojoj posao finansijskog direktora radimo mi.',
  ],
  // C10: the Predaja portfelja heading.
  [
    'Predaja portfelja, uz dogovor koji stoji na papiru.',
    'Predaja knjigovodstvene kancelarije, bez prekida za Vaše klijente.',
  ],
  // C13: the two Akademija claims.
  [
    'Lekcija je tekst, slika i provera, a video je dodatak.',
    'Lekcija je tekst, slika, animacija, snimak i provera.',
  ],
  [
    'Snimak ekrana ili govor pred kamerom ide tamo gde se nešto mora videti. Nijedna obuka nije samo spisak snimaka.',
    'Snimak ekrana, govor pred kamerom i, gde obuka to ima, jedna živa sesija sa pitanjima.',
  ],
  ['Video gde pomaže', 'Snimci i žive sesije'],
  // C12: the price list says what it depends on, not what we called it.
  [
    'Sve cene su mesečne, bez PDV-a. Cena zavisi od modula koje uključite, pa stoji [CENA] dok se ne potvrdi.',
    'Sve cene su mesečne, bez PDV-a. Cena zavisi od modula koje uključite, pa dok nije potvrđena stoji „Na upit” i dobijate je pisano.',
  ],
];

/** C8: the topic on Konsalting that the focus no longer covers. */
const DROPPED_CARDS = ['Test samostalnosti'];

/**
 * C12: a price that was never decided is emptied, so the page prints
 * "Na upit" rather than a note we left ourselves.
 */
function emptyPlaceholderPrice(entry: Record<string, unknown>): boolean {
  const price = entry.price;
  if (typeof price !== 'string' || !/^\s*\[.*\]\s*$/.test(price)) return false;
  entry.price = null;
  return true;
}

function rewrite(value: unknown, depth = 0): { value: unknown; changed: boolean } {
  if (depth > 10) return { value, changed: false };

  if (typeof value === 'string') {
    let next = value;
    for (const [from, to] of SENTENCES) if (next === from) next = to;
    return { value: next, changed: next !== value };
  }

  if (Array.isArray(value)) {
    let changed = false;
    const kept: unknown[] = [];
    for (const row of value) {
      const entry = row as Record<string, unknown> | null;
      if (entry && DROPPED_CARDS.includes(String(entry.title ?? ''))) {
        changed = true;
        continue;
      }
      const next = rewrite(row, depth + 1);
      if (next.value && typeof next.value === 'object' && !Array.isArray(next.value)) {
        if (emptyPlaceholderPrice(next.value as Record<string, unknown>)) changed = true;
      }
      changed = changed || next.changed;
      kept.push(next.value);
    }
    return { value: kept, changed };
  }

  if (value && typeof value === 'object') {
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [key, one] of Object.entries(value as Record<string, unknown>)) {
      const next = rewrite(one, depth + 1);
      changed = changed || next.changed;
      out[key] = next.value;
    }
    return { value: out, changed };
  }

  return { value, changed: false };
}

export async function roundSixCopy(payload: Payload): Promise<void> {
  let touched = 0;

  for (const collection of ['pages', 'posts', 'services', 'courses'] as const) {
    const found = await payload.find({
      collection,
      limit: 0,
      pagination: false,
      depth: 0,
      overrideAccess: true,
    });

    for (const doc of found.docs as unknown as Record<string, unknown>[]) {
      const { id, createdAt: _c, updatedAt: _u, ...rest } = doc;
      const next = rewrite(rest);
      if (!next.changed) continue;

      await payload.update({
        collection,
        id: id as number,
        data: next.value as never,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
      touched += 1;
      console.log(`  ${collection} #${String(id)}`);
    }
  }

  if (!touched) console.log('  Sve rečenice su već nove.');
}
