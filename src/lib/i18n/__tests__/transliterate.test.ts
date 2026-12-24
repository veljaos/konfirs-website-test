import { describe, expect, it } from 'vitest';
import { bothScripts, cyrillicToLatin, latinToCyrillic, toSearchLatin } from '../transliterate';

describe('latinToCyrillic', () => {
  it('reads lj, nj and dž as single letters', () => {
    expect(latinToCyrillic('Ljubljana')).toBe('Љубљана');
    expect(latinToCyrillic('njegov')).toBe('његов');
    expect(latinToCyrillic('džep')).toBe('џеп');
    expect(latinToCyrillic('NJEGOV')).toBe('ЊЕГОВ');
  });

  it('splits a digraph that straddles a prefix', () => {
    expect(latinToCyrillic('nadživeti')).toBe('надживети');
    expect(latinToCyrillic('nadživela')).toBe('надживела');
    expect(latinToCyrillic('injekcija')).toBe('инјекција');
    expect(latinToCyrillic('konjunktura')).toBe('конјунктура');
    expect(latinToCyrillic('podžanr')).toBe('поджанр');
  });

  it('maps the whole alphabet, upper and lower case', () => {
    expect(latinToCyrillic('abcčćdđefghijklmnoprsštuvzž')).toBe('абцчћдђефгхијклмнопрсштувзж');
    expect(latinToCyrillic('ABCČĆDĐEFGHIJKLMNOPRSŠTUVZŽ')).toBe('АБЦЧЋДЂЕФГХИЈКЛМНОПРСШТУВЗЖ');
  });

  it('leaves wordmarks, addresses and links in Latin', () => {
    expect(latinToCyrillic('Konfirs vodi knjige')).toBe('Konfirs води књиге');
    expect(latinToCyrillic('Liro je gotov proizvod')).toBe('Liro је готов производ');
    expect(latinToCyrillic('Pišite na office@konfirs.com')).toBe('Пишите на office@konfirs.com');
    expect(latinToCyrillic('Vidi https://konfirs.com/usluge danas')).toBe(
      'Види https://konfirs.com/usluge данас',
    );
  });

  it('keeps punctuation, digits and formatting as they are', () => {
    expect(latinToCyrillic('7. 12. 2026. — 1.234,56 RSD')).toBe('7. 12. 2026. — 1.234,56 RSD');
  });

  it('is empty-safe', () => {
    expect(latinToCyrillic('')).toBe('');
  });
});

describe('cyrillicToLatin', () => {
  it('maps single letters and digraph letters', () => {
    expect(cyrillicToLatin('порез')).toBe('porez');
    expect(cyrillicToLatin('Љубљана')).toBe('Ljubljana');
    expect(cyrillicToLatin('ЊЕГОВ')).toBe('NJEGOV');
    expect(cyrillicToLatin('џеп')).toBe('džep');
  });

  it('round-trips a sentence authored in Latin', () => {
    const latin = 'Knjigovodstvo za male firme, bez čekanja i bez žurbe.';
    expect(cyrillicToLatin(latinToCyrillic(latin))).toBe(latin);
  });
});

describe('toSearchLatin', () => {
  it('reduces both scripts and both cases to one form', () => {
    expect(toSearchLatin('порез')).toBe('porez');
    expect(toSearchLatin('Porez')).toBe('porez');
    expect(toSearchLatin('POREZ')).toBe('porez');
  });

  it('keeps diacritics, which the search engine folds itself', () => {
    expect(toSearchLatin('Čačak')).toBe('čačak');
  });
});

describe('bothScripts', () => {
  it('yields a field that matches a query in either script', () => {
    const indexed = bothScripts('porez na dodatu vrednost');
    expect(indexed).toContain('porez na dodatu vrednost');
    expect(indexed).toContain('порез на додату вредност');
  });
});

describe('ICU messages', () => {
  it('keeps an argument name in Latin so next-intl can still find it', () => {
    expect(latinToCyrillic('{minutes} min čitanja')).toBe('{minutes} мин читања');
  });

  it('keeps plural keywords but converts the text inside each arm', () => {
    expect(latinToCyrillic('{count, plural, one {# dokument} other {# dokumenata}}')).toBe(
      '{count, plural, one {# документ} other {# докумената}}',
    );
  });

  it('leaves a bare word in braces alone, because ICU reads it as an argument', () => {
    expect(latinToCyrillic('{dokument}')).toBe('{dokument}');
  });

  it('keeps a number format intact', () => {
    expect(latinToCyrillic('{total, number, integer} dinara')).toBe(
      '{total, number, integer} динара',
    );
  });

  it('does not mistake a brace in prose for an argument', () => {
    expect(latinToCyrillic('zagrada { i tekst')).toBe('заграда { и текст');
  });
});

describe('rich message tags', () => {
  it('leaves the tag names of a rich message in Latin', () => {
    expect(latinToCyrillic('Pročitao sam <privacy>politiku privatnosti</privacy>.')).toBe(
      'Прочитао сам <privacy>политику приватности</privacy>.',
    );
  });

  it('converts the words between the tags, tag by tag', () => {
    expect(latinToCyrillic('Vidite <link>uslove</link> i <b>cenovnik</b>.')).toBe(
      'Видите <link>услове</link> и <b>ценовник</b>.',
    );
  });

  it('does not mistake a comparison for a tag', () => {
    expect(latinToCyrillic('manje od 5 < 6 i veće')).toBe('мање од 5 < 6 и веће');
  });

  it('keeps a tag name with a hyphen or a digit in it', () => {
    expect(latinToCyrillic('<cta-2>Javite se</cta-2>')).toBe('<cta-2>Јавите се</cta-2>');
  });
});

describe('what a Cyrillic page must not convert', () => {
  it('leaves the marks the code reads after the conversion', () => {
    expect(latinToCyrillic('[DEMO] Demo je gotova firma')).toBe('[DEMO] Демо је готова фирма');
    expect(latinToCyrillic('[PLACEHOLDER] rok')).toBe('[PLACEHOLDER] рок');
    expect(latinToCyrillic('Rok je [PROVERITI: 60 dana].')).toContain('[PROVERITI');
  });

  it('keeps a foreign name in Latin in every case, with its ending in Cyrillic', () => {
    expect(latinToCyrillic('U Metabaseu, iz Excela, pod Windowsom.')).toBe(
      'У Metabase-у, из Excel-а, под Windows-ом.',
    );
    expect(latinToCyrillic('Pišite nam na WhatsApp.')).toBe('Пишите нам на WhatsApp.');
  });
});

describe('what a firm and a file call themselves', () => {
  it('stays Latin', () => {
    expect(latinToCyrillic('SHA-256 otisak')).toBe('SHA-256 отисак');
    expect(latinToCyrillic('Dobavljač: Dunavik Solutions d.o.o.')).toBe(
      'Добављач: Dunavik Solutions d.o.o.',
    );
  });
});

describe('what a round of reading found in Cyrillic', () => {
  it('leaves an address, a currency code and the plans as they are', () => {
    expect(latinToCyrillic('Kalendar je na konfirs.com.')).toBe('Календар је на konfirs.com.');
    expect(latinToCyrillic('Obrazac je na apr.gov.rs/upit.')).toContain('apr.gov.rs/upit');
    expect(latinToCyrillic('Cena u RSD, plan Pro ili Enterprise')).toBe(
      'Цена у RSD, план Pro или Enterprise',
    );
    expect(latinToCyrillic('Pro forma i regularan rad')).toBe('Про форма и регуларан рад');
    expect(latinToCyrillic('Konfirs d.o.o. Beograd, Timočka 22')).toBe(
      'Konfirs d.o.o. Beograd, Тимочка 22',
    );
  });
});
