import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));

const { acceptedNow, inForce, versionOf } = await import('../store');
const { gatesOfPlan, missingFor, isOpen } = await import('../gates');
const { fillLegal, readLegal, spans } = await import('../text');
const { printedBlocks } = await import('../print');

const row = (id: number, document: string, day: string, title = 'Naslov') => ({
  id,
  document,
  title,
  _status: 'published',
  validFrom: `${day}T00:00:00.000Z`,
  articles: [{ heading: 'Prvi', text: 'Rok je {{dana}} dana.' }],
  values: { dana: '14' },
});

/** Just enough of Payload for what these functions ask of it. */
const base = (texts: ReturnType<typeof row>[], firm = 0) =>
  ({
    find: ({ where }: { where: { and: Record<string, unknown>[] } }) => {
      const wanted = (where.and[1] as { document?: { in?: string[]; equals?: string } }).document;
      return Promise.resolve({
        docs: texts.filter(
          (one) => wanted?.in?.includes(one.document) ?? one.document === wanted?.equals,
        ),
      });
    },
    count: () => Promise.resolve({ totalDocs: firm }),
  }) as never;

describe('versions of a legal text', () => {
  it('applies the newest whose day has come', () => {
    const all = [
      { id: 1, validFrom: '2027-01-01' as const },
      { id: 2, validFrom: '2027-03-01' as const },
      { id: 3, validFrom: '2027-03-01' as const },
    ];
    expect(inForce(all as never, '2026-12-31' as never)).toBeNull();
    expect(inForce(all as never, '2027-02-28' as never)?.id).toBe(1);
    expect(inForce(all as never, '2027-03-01' as never)?.id).toBe(3);
  });

  it('keeps the figures it was published with', () => {
    expect(versionOf(row(1, 'reklamacije', '2027-01-01'))?.articles[0]?.text).toBe(
      'Rok je 14 dana.',
    );
  });

  it('writes down which version was accepted, and nothing that is not confirmed', async () => {
    const payload = base([
      row(4, 'reklamacije', '2020-01-01', 'Reklamacije'),
      row(9, 'uslovi', '2099-01-01', 'Uslovi'),
    ]);
    const accepted = await acceptedNow(payload, ['reklamacije', 'uslovi']);
    expect(accepted).toHaveLength(1);
    expect(accepted[0]).toMatchObject({ document: 'Reklamacije', version: 4 });
  });
});

describe('what stays closed without its texts', () => {
  it('names what is missing for a sale to a private person', async () => {
    const some = base([row(1, 'reklamacije', '2020-01-01')]);
    expect(await missingFor(some, 'privateSale')).toEqual([
      'Pravo na odustanak',
      'Uslovi obuka za fizička lica',
    ]);
  });

  it('opens a watched exam only with the notice and the assessment', async () => {
    const notice = [row(1, 'nadzirani-ispit', '2020-01-01')];
    expect(await isOpen(base(notice, 0), 'watchedExam')).toBe(false);
    expect(await isOpen(base(notice, 1), 'watchedExam')).toBe(true);
    expect(await isOpen(base([], 1), 'watchedExam')).toBe(false);
  });

  it('knows which plan rests on which text', () => {
    expect(gatesOfPlan({ product: 'baza-znanja', opens: ['knowledge'] })).toEqual(['knowledge']);
    expect(gatesOfPlan({ product: 'liro-business-apps', opens: [] })).toEqual(['liro']);
    expect(gatesOfPlan({ product: 'generator-dokumenata', opens: ['documents'] })).toEqual([]);
  });
});

describe('how a legal text is written', () => {
  it('reads paragraphs, lists and tables', () => {
    expect(
      readLegal('Prvi red\nnastavak.\n\n- jedan\n- dva\n\n| A | B |\n| --- | --- |\n| 1 | 2 |'),
    ).toEqual([
      { kind: 'text', text: 'Prvi red nastavak.' },
      { kind: 'list', items: ['jedan', 'dva'] },
      { kind: 'table', head: ['A', 'B'], rows: [['1', '2']] },
    ]);
  });

  it('makes links of addresses it knows and of nothing else', () => {
    expect(spans('Vidi [ovde](/pravno/uslovi).')[1]).toEqual({
      text: 'ovde',
      href: '/pravno/uslovi',
    });
    expect(spans('[klik](javascript:alert(1))')).toHaveLength(1);
  });

  it('leaves a name nobody filled in where it is', () => {
    expect(fillLegal('{{pib}} i {{mb}}', { pib: '1' })).toBe('1 i {{mb}}');
  });

  it('puts the word after a number in the right form', () => {
    const say = (n: string) => fillLegal('{{n}} meseci, {{n}} dana, {{n}} godina', { n });
    expect(say('1')).toBe('1 mesec, 1 dan, 1 godina');
    expect(say('3')).toBe('3 meseca, 3 dana, 3 godine');
    expect(say('12')).toBe('12 meseci, 12 dana, 12 godina');
    expect(say('21')).toBe('21 mesec, 21 dan, 21 godina');
    expect(fillLegal('30. dana', {})).toBe('30. dana');
  });

  it('prints numbered articles and a place for each signature', () => {
    const blocks = printedBlocks({
      title: 'Ugovor',
      articles: [{ heading: 'Predmet', text: 'Vidi [ovde](/x).\n\n- stavka' }],
      signatures: ['Za Konfirs', 'Klijent'],
    });
    expect(blocks.map((one) => one.kind)).toEqual([
      'title',
      'article',
      'text',
      'dash',
      'signature-row',
    ]);
    expect(blocks[2]?.text).toBe('Vidi ovde.');
  });
});
