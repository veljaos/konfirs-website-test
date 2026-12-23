/**
 * English, for the English pages' own index.
 *
 * The Serbian stemmer cuts Serbian endings, and "a", "to" and "me" are
 * words in both languages with nothing in common, so English has its own
 * list and its own endings. A handful of rules is enough: the plural, "-ing"
 * and "-ed", with the same answer on both sides being all that is asked.
 */
const NOTHING = new Set(
  (
    'a about am an and any are as at be been but by can could did do does for from get had has have ' +
    'how i if in into is it its just like may me might my need of on one or our please say should ' +
    'so some tell than thanks that the their them then there these they this to us want was we were ' +
    'what when where which who whom why will with would you your hello hi know see'
  ).split(' '),
);

export function saysNothingInEnglish(word: string): boolean {
  return NOTHING.has(word);
}

export function englishStem(word: string): string {
  if (word.length < 4 || /\d/.test(word)) return word;
  let stem = word;
  if (stem.endsWith('ies') && stem.length > 4) stem = `${stem.slice(0, -3)}y`;
  else if (/(ss|sh|ch|x|z)es$/.test(stem)) stem = stem.slice(0, -2);
  else if (stem.endsWith('s') && !/(ss|us|is)$/.test(stem)) stem = stem.slice(0, -1);

  for (const ending of ['ing', 'ed']) {
    const cut = stem.slice(0, -ending.length);
    // Something that can be said has to be left: "bring" is not "br".
    if (!stem.endsWith(ending) || cut.length < 3 || !/[aeiouy]/.test(cut)) continue;
    stem = /([bdgmnprt])\1$/.test(cut) ? cut.slice(0, -1) : cut;
    break;
  }
  // "service" and "servicing", "company" and its forms meet without the "e".
  return stem.length > 4 && stem.endsWith('e') ? stem.slice(0, -1) : stem;
}
