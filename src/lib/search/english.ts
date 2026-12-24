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
    'how i if in into is it its just like many may me might much my need of on one or our please say should ' +
    'so some tell than thanks that the their them then there these they this to us want was we were ' +
    'what when where which who whom why will with would you your hello hi know see'
  ).split(' '),
);

export function saysNothingInEnglish(word: string): boolean {
  return NOTHING.has(word);
}

/**
 * The words of the trade that mean one thing, for the English index only. The
 * list in the admin is Serbian and belongs to Veljko. These are the pairs a
 * dictionary gives, not the questions somebody asked.
 */
export const ENGLISH_PAIRS: { from: string; to: string[] }[] = [
  { from: 'cost', to: ['price'] },
  { from: 'fee', to: ['price'] },
  { from: 'price', to: ['cost'] },
  { from: 'bookkeeping', to: ['accounting'] },
  { from: 'bookkeeper', to: ['accountant'] },
  { from: 'salary', to: ['payroll'] },
  { from: 'wages', to: ['payroll', 'salary'] },
  { from: 'application', to: ['app'] },
  { from: 'software', to: ['program', 'app'] },
  { from: 'freelancer', to: ['sole trader'] },
  { from: 'entrepreneur', to: ['sole trader'] },
  { from: 'incorporate', to: ['starting a company'] },
  { from: 'dictionary', to: ['glossary'] },
  { from: 'course', to: ['training'] },
];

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
