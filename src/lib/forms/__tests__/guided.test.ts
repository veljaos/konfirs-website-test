import { describe, expect, it } from 'vitest';
import forms from '../../../../scripts/seed/guided-forms.json';
import { GuidedForms } from '@/payload/collections/guided-forms';
import { GUIDED_ICONS } from '../guided-icons';
import { isAsked, parseGuided, questionsOf, readAnswers, type Sent } from '../guided';
import { leadRows } from '../lead-rows';

const form = (kind: string) => {
  const row = forms.find((one) => one.kind === kind);
  if (!row) throw new Error(kind);
  const read = parseGuided(row as never);
  if (!read) throw new Error(kind);
  return read;
};
const ask = (kind: string, sent: Sent) => readAnswers(form(kind), sent);

const steps = GuidedForms.fields.find((one) => 'name' in one && one.name === 'steps') as {
  validate: (value: unknown) => string | true;
};

describe('the forms filled in step by step', () => {
  it('reads what was chosen in the words of the form', () => {
    const { answers, errors } = ask('predaja', {
      'q.razlog': ['penzija'],
      'q.kada': ['do-godinu'],
      'q.klijenti.doo': ['12'],
      'q.klijenti.preduzetnici': ['30'],
      'q.najvaznije': ['mir-klijenata', 'zaposleni'],
    });
    expect(errors).toEqual({});
    expect(answers).toEqual([
      { question: 'Zbog čega predajete kancelariju?', answer: 'Odlazim u penziju' },
      { question: 'Kada biste predali klijente?', answer: 'Tokom godine' },
      { question: 'Koliko klijenata imate, po vrsti?', answer: 'D.o.o.: 12, Preduzetnici: 30' },
      {
        question: 'Šta Vam je najvažnije?',
        answer: 'Da klijenti budu zbrinuti, Da zaposleni zadrže posao',
      },
    ]);
  });

  it('says which question must be answered', () => {
    expect(ask('likvidacija', {}).errors).toEqual({
      'q.oblik': 'answerNeeded',
      'q.posluje': 'answerNeeded',
      'q.dugovi': 'answerNeeded',
    });
  });

  it('asks whom the company owes only when it owes', () => {
    const one = form('likvidacija');
    const question = questionsOf(one).find((row) => row.key === 'kome-duguje')!;
    expect(isAsked(one, question, { 'q.dugovi': ['ne'] })).toBe(false);
    expect(isAsked(one, question, { 'q.dugovi': ['da'] })).toBe(true);
    // An answer left from before the change of mind is not carried along.
    const sent = {
      'q.oblik': ['doo'],
      'q.posluje': ['ne'],
      'q.dugovi': ['ne'],
      'q.kome-duguje': ['drzava'],
    };
    expect(ask('likvidacija', sent).answers.map((row) => row.question)).not.toContain(
      'Kome firma duguje?',
    );
  });

  it('refuses an answer that was never offered', () => {
    expect(
      ask('predaja', {
        'q.razlog': ['<b>x</b>'],
        'q.kada': ['odmah'],
        'q.klijenti.doo': ['-4'],
      }).errors,
    ).toMatchObject({ 'q.razlog': 'fieldInvalid', 'q.klijenti': 'fieldInvalid' });
  });

  it.each(forms.map((one) => [one.kind, one] as const))('%s holds together', (_, one) => {
    expect(steps.validate(one.steps)).toBe(true);
    for (const question of one.steps.flatMap((step) => step.questions as { choices?: unknown }[])) {
      for (const choice of (question.choices ?? []) as { icon: string }[]) {
        expect(Object.keys(GUIDED_ICONS)).toContain(choice.icon);
      }
    }
  });

  it('stops an editor from hanging a question on one that is not before it', () => {
    const choices = [{ key: 'da', label: 'Da' }];
    const first = { key: 'a', text: 'A?', kind: 'one', choices };
    const second = { key: 'b', text: 'B?', kind: 'text', dependsOn: 'a', dependsValue: 'da' };
    expect(steps.validate([{ questions: [first, second] }])).toBe(true);
    expect(steps.validate([{ questions: [second, first] }])).toContain('ne stoji pre njega');
    expect(steps.validate([{ questions: [first, { ...second, dependsValue: 'ne' }] }])).toContain(
      'nema',
    );
    expect(steps.validate([{ questions: [{ ...first, choices: [] }] }])).toContain('nijedan');
  });

  it('never asks for the name of a client', () => {
    for (const kind of ['predaja', 'liro-partner']) {
      expect(form(kind).note).toContain('Ne pišite imena');
      expect(questionsOf(form(kind)).some((one) => /ime(na)? klij/i.test(one.text))).toBe(false);
    }
  });

  it('is read as a list in the admin and in the e-mail', () => {
    expect(
      leadRows({
        name: 'Petar',
        vatStatus: 'not-registered',
        answers: [{ question: 'Da li firma još posluje?', answer: 'Ne' }],
      }),
    ).toEqual([
      { label: 'Ime i prezime', value: 'Petar' },
      { label: 'PDV', value: 'Ne' },
      { label: 'Da li firma još posluje?', value: 'Ne' },
    ]);
  });
});
