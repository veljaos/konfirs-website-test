import type { Payload } from 'payload';
import { placeholder, upsert } from './helpers';

/**
 * One code list, seeded so the section is not an empty page.
 *
 * The currency codes are a real list and a safe one: they are ISO 4217,
 * they do not change, and they sit next to the exchange rate the platform
 * already publishes. The lists that matter to a Serbian bookkeeper, payment
 * codes and municipality codes and the activity classification, are not
 * invented here. An invented code is worse than a missing one, and Veljko
 * has said he will paste those in himself.
 *
 * The shape of `data` is the whole point of the example: the first line
 * names the columns, a line starting with `#` is a note, and the separator
 * is whatever was pasted. This one is semicolon separated, which is what a
 * file from a Serbian authority usually is.
 */

const CURRENCIES = `Šifra;Brojčana oznaka;Naziv
# ISO 4217. Valute koje se najčešće javljaju na fakturama u Srbiji.
AUD;036;Australijski dolar
BAM;977;Konvertibilna marka
CAD;124;Kanadski dolar
CHF;756;Švajcarski franak
CNY;156;Kineski juan
CZK;203;Češka kruna
DKK;208;Danska kruna
EUR;978;Evro
GBP;826;Britanska funta
HUF;348;Mađarska forinta
JPY;392;Japanski jen
NOK;578;Norveška kruna
PLN;985;Poljski zlot
RSD;941;Srpski dinar
RUB;643;Ruska rublja
SEK;752;Švedska kruna
TRY;949;Turska lira
USD;840;Američki dolar`;

export async function seedCodeLists(payload: Payload): Promise<void> {
  await upsert(
    payload,
    'code-lists',
    { and: [{ site: { equals: 'www' } }, { slug: { equals: 'sifre-valuta' } }] },
    {
      site: 'www',
      name: 'Šifre valuta',
      slug: 'sifre-valuta',
      intro:
        'Oznake valuta po standardu ISO 4217. Iste oznake koristi i kursna lista Narodne banke Srbije.',
      authority: 'ISO 4217',
      authorityUrl: 'https://www.iso.org/iso-4217-currency-codes.html',
      data: CURRENCIES,
      note: 'Spisak nije potpun: ovde su valute koje se kod nas najčešće javljaju.',
      placeholderNote: placeholder(
        'primer šifarnika. Veljko dodaje šifre plaćanja, šifre opština i šifarnik delatnosti.',
      ),
      _status: 'published',
    },
  );
}
