import { KIND_META, TODO_KINDS } from '@/lib/todo/kinds';
import type { Payload } from 'payload';
import type { BlockKind, DocumentBlock } from '@/lib/documents/envelope';
import { seedGlobal } from './helpers';

const block = (kind: BlockKind, text: string, when?: string): DocumentBlock => ({
  kind,
  text,
  ...(when ? { when } : {}),
});

/**
 * What a private person reads, ticks and is sent when they buy.
 *
 * Written from Zakon o zaštiti potrošača (SG RS 35/2026) and the rulebook on
 * the form (SG RS 82/2026). A lawyer has not read it yet: docs/DATA-NEEDED.md
 * says so, and every sentence is a field in the admin.
 */
export const WITHDRAWAL = {
  days: 14,
  months: 12,
  returnDays: 14,
  notice:
    'Od ugovora možete da odustanete u roku od {{dana}} dana od dana kupovine, bez navođenja razloga i bez troškova. Dovoljno je da nam u tom roku pošaljete izjavu: na strani {{strana}}, imejlom na {{prodavac_imejl}} ili poštom na adresu {{prodavac_adresa}}. Novac vraćamo najkasnije {{povracaj}} dana od prijema izjave, istim putem kojim ste platili.\n\nAko izričito zatražite da počnemo pre isteka tog roka, kod usluge plaćate srazmerni deo za ono što je do izjave izvršeno, a kada je usluga izvršena u celini pravo prestaje. Kod digitalnog sadržaja pravo prestaje kada Vam se pristup otvori uz Vašu saglasnost.',
  button: 'Kupi i plati',
  consentContent:
    'Izričito tražim da mi se pristup otvori odmah i znam da time gubim pravo na odustanak.',
  consentService:
    'Izričito tražim da obuka počne pre isteka 14 dana i znam da gubim pravo na odustanak kada bude u potpunosti održana.',
  consentSubscription:
    'Izričito tražim da pretplata počne pre isteka 14 dana i znam da za dane do odustanka plaćam srazmerni deo.',
  withoutConsent:
    'Možete da kupite i bez ove saglasnosti. Pristup se tada otvara kada istekne rok od {{dana}} dana.',
  contract: [
    block('title', 'UGOVOR O KUPOVINI NA DALJINU'),
    block('number', 'Broj {{broj}}'),
    block(
      'plain',
      'Prodavac: {{prodavac}}, {{prodavac_adresa}}, PIB {{prodavac_pib}}, matični broj {{prodavac_mb}}, imejl {{prodavac_imejl}}.',
    ),
    block('plain', 'Kupac: {{kupac}}[[, {{kupac_adresa}}]], imejl {{kupac_imejl}}.'),
    block('article', 'Šta je kupljeno'),
    block('text', 'Kupac je dana {{datum}} kupio: {{sta}}.'),
    block('text', 'Ukupna cena sa PDV-om je {{iznos}}. Drugih troškova nema.'),
    block('article', 'Plaćanje i početak'),
    block('text', 'Kupac plaća po predračunu broj {{broj}}.'),
    block(
      'text',
      'Pristup se otvara istog radnog dana kada uplata legne. Obuka sa zakazanim terminima počinje po rasporedu.',
      '!otvara_se',
    ),
    block(
      'text',
      'Kupac nije tražio da izvršenje počne pre isteka roka za odustanak. Zato se pristup otvara {{otvara_se}}, ako je uplata do tada legla.',
      'otvara_se',
    ),
    block('article', 'Pravo na odustanak'),
    block('text', '{{obavestenje}}'),
    block('text', 'Poslednji dan za slanje izjave o odustanku je {{poslednji_dan}}.'),
    block('article', 'Potvrda saglasnosti', 'saglasnost'),
    block(
      'text',
      'Kupac je dana {{saglasnost_vreme}} sam označio i time potvrdio: „{{saglasnost}}”',
      'saglasnost',
    ),
    block('article', 'Saobraznost, reklamacije i sporovi'),
    block('text', 'Prodavac odgovara za to da kupljeno odgovara ugovoru.'),
    block(
      'text',
      'Reklamaciju kupac šalje na {{prodavac_imejl}}. Prijem potvrđujemo odmah, odgovaramo najkasnije za 8 dana, a rešavamo je najkasnije za 15 dana od prijema.',
    ),
    block(
      'text',
      'Kupac može spor da reši i vansudski, pred telom sa Liste tela za vansudsko rešavanje potrošačkih sporova koju vodi ministarstvo nadležno za zaštitu potrošača.',
    ),
  ],
  form: [
    block(
      'title',
      'Izjava o odustanku od ugovora zaključenog na daljinu ili ugovora koji se zaključuje izvan poslovnih prostorija',
    ),
    block('plain', 'Popunjava trgovac:'),
    block('plain', 'Naziv: {{prodavac}}'),
    block('plain', 'Adresa: {{prodavac_adresa}}'),
    block('plain', 'Elektronska pošta: {{prodavac_imejl}}'),
    block('plain', 'Popunjava potrošač:'),
    block(
      'plain',
      'Ovim obaveštavam da odustajem od ugovora o prodaji sledeće robe/usluge (*): ______________________________',
    ),
    block('plain', 'Datum zaključenja ugovora: ____________________'),
    block('plain', 'Datum prijema robe: ____________________'),
    block(
      'plain',
      'Razlozi za odustanak (nije obavezno popunjavati): ______________________________',
    ),
    block('plain', 'Ime i prezime potrošača: ______________________________'),
    block('plain', 'Adresa potrošača: ______________________________'),
    block('plain', 'Potpis potrošača (ukoliko se dostavlja poštom): ____________________'),
    block('plain', 'Datum (popunjavanja obrasca): ____________________'),
    block('plain', '(*) Precrtati nepotrebno.'),
  ],
  pageLead:
    'Ako ste kupili kao fizičko lice, možete da se predomislite. Razlog ne morate da navedete, a potvrdu da smo izjavu primili dobijate odmah, imejlom.',
  receipt:
    'Primili smo Vašu izjavu o odustanku. Ako novac treba da se vrati, vraćamo ga najkasnije za {{povracaj}} dana, istim putem kojim ste platili. Iznos Vam javljamo pre toga.',
  returned:
    'Vratili smo Vam {{iznos}}, dana {{datum}}, za kupovinu po predračunu {{broj}}. Na račun stiže u roku u kome ga Vaša banka knjiži.',
  companyDays: 5,
  companyTerms:
    'Otkazivanje je besplatno do {{radnih_dana}} radnih dana pre početka obuke. Posle toga umesto prijavljene osobe možete da pošaljete drugu, a cena se ne vraća.',
};

/** Every kind of reminder as a row, so that each can be seen and changed. */
export async function seedReminders(payload: Payload): Promise<void> {
  const kinds = TODO_KINDS.map((kind) => ({
    kind,
    show: true,
    mail: true,
    ...(KIND_META[kind].days ? { days: KIND_META[kind].days.value } : {}),
  }));
  const data = { address: 'office@konfirs.com', time: '08:00', most: 10, kinds };
  await seedGlobal(payload, 'todo', data, (current) =>
    Boolean((current.kinds as unknown[] | undefined)?.length),
  );
}

export async function seedWithdrawal(payload: Payload): Promise<void> {
  await seedGlobal(payload, 'withdrawal', WITHDRAWAL, (current) => Boolean(current.notice));
}
