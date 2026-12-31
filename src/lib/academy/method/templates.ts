import type { LessonType } from '../model';

/**
 * How a lesson of each kind is laid out before a word is written.
 *
 * The blocks are empty and carry a name that says what goes in them, which
 * the editor sees in the list and a learner never does. An empty block that
 * was forgotten cannot be published, because its own text is required.
 */
type Block = Record<string, unknown> & { blockType: string; blockName: string };

const text = (blockName: string): Block => ({ blockType: 'lessonText', blockName });
const note = (tone: string, blockName: string): Block => ({
  blockType: 'lessonNote',
  tone,
  blockName,
});
const questions = (blockName: string, count = 3): Block => ({
  blockType: 'lessonQuestions',
  blockName,
  count,
});
const work = (blockName: string): Block => ({ blockType: 'lessonCase', blockName });

const TEMPLATES: Record<LessonType, () => Block[]> = {
  concept: () => [
    note('situation', 'Pitanje ili situacija iz svakodnevnog posla'),
    text('Objašnjenje, uz ilustraciju ili animaciju'),
    note('example', 'Jasan primer'),
    note('counterexample', 'Suprotan primer: šta to nije'),
    questions('Razvrstavanje i dva do tri pitanja'),
    note('takeaway', 'Šta da zapamte'),
  ],
  procedure: () => [
    text('Kada i zašto ovo treba'),
    { blockType: 'lessonChecklist', blockName: 'Šta mora da bude spremno pre početka' },
    text('Ceo postupak na jednom mestu'),
    { blockType: 'lessonSteps', blockName: 'Postupak korak po korak, uz snimak ako postoji' },
    questions('Polaznik to uradi sam'),
    note('warning', 'Šta uraditi kada ne uspe'),
    { blockType: 'lessonChecklist', blockName: 'Kontrolna lista za preuzimanje' },
  ],
  regulatoryChange: () => [
    text('Na koga se odnosi i od kada'),
    { blockType: 'lessonCompare', blockName: 'Staro i novo pravilo, jedno pored drugog' },
    { blockType: 'lessonCommit', blockName: 'Pitanje na koje se odgovara pre objašnjenja' },
    work('Slučaj po novom pravilu'),
    work('Slučaj na dan prelaska'),
    questions('Još slučajeva'),
    { blockType: 'lessonChecklist', blockName: 'Šta uraditi ove nedelje' },
    { blockType: 'lessonLaw', blockName: 'Izvor propisa' },
  ],
  decision: () => [
    note('situation', 'Situacija sa otvorenim pitanjem'),
    { blockType: 'lessonCommit', blockName: 'Polaznik se prvo opredeli' },
    text('Posledica, i kako razmišlja neko ko to radi svaki dan'),
    work('Rešen primer'),
    work('Delimično rešen slučaj'),
    work('Samostalan slučaj'),
    note('mistake', 'Česta greška'),
    questions('Pomešani slučajevi, bez pomoći'),
    note('reflection', 'Razmislite o svojoj firmi'),
  ],
};

export const templateOf = (type: LessonType): Block[] => TEMPLATES[type]();
