/**
 * The texts of the site as drafts: privacy, cookies, the company, terms.
 *
 * Written from the law in force on 31.12.2026 and from what the code does.
 * They stay drafts until Veljko confirms them in the admin. ZZPL is the
 * Personal Data Protection Act, SG RS 87/2018.
 */
export const PRIVACY = `
# Politika privatnosti
> Koje Vaše podatke imamo, zašto, koliko dugo i ko ih još vidi. Napisano po tome kako sajt zaista radi.

## Ko odgovara za Vaše podatke
Rukovalac je {{firma}}, {{adresa}}, matični broj {{mb}}, PIB {{pib}}. Za sve što se tiče podataka pišite na [{{imejl}}](mailto:{{imejl}}).

Ova politika važi za svih pet sajtova: konfirs.com, liro.konfirs.com, insights.konfirs.com, intelligence.konfirs.com i akademija.konfirs.com.

Lice za zaštitu podataka nismo odredili, jer nas zakon na to ne obavezuje. Na Vaše pismo odgovara neko od nas, a ne program.
@@ ZZPL (SG RS 87/2018), čl. 23 st. 1 t. 1 i 2. Obaveza da se odredi lice za zaštitu podataka: čl. 56. PROVERITI: Veljko potvrđuje da osnovna delatnost firme ne traži redovan i sistematski nadzor nad velikim brojem ljudi.

## Kada nam pišete preko obrasca
Uzimamo ono što sami upišete: ime, imejl adresu, naziv firme, PIB ili matični broj, poruku, odgovore na pitanja i dokumente koje priložite. Pamtimo i stranu sa koje je upit poslat i vreme.

Služi da Vam odgovorimo i pripremimo ponudu. Osnov su radnje pre ugovora, koje sami tražite. Bez imejl adrese ne možemo da odgovorimo, a sve ostalo je Vaš izbor.

Isto važi za upitnik, prijavu partnera, pitanje petkom i prijavu na listu čekanja za obuku. Rezultat kalkulatora šaljemo na adresu koju upišete.
@@ ZZPL, čl. 12 st. 1 t. 2 (ugovor i radnje pre ugovora), čl. 23 st. 2 t. 5. Obrasci u kodu: src/lib/forms/actions.ts, zbirka leads.

## Kada imate nalog
Čuvamo ime, imejl adresu, lozinku u obliku iz kog ne može da se pročita, drugi faktor prijave, ključ za prijavu ako ste ga dodali i uređaje kojima ste odlučili da verujete. Ako ste ga upisali, tu je i naziv firme sa PIB-om.

Pokušaje prijave beležimo da bismo sprečili pogađanje lozinke. Umesto adrese sa koje ste došli čuvamo njen otisak.

Osnov je ugovor o nalogu, a kod zaštite prijave naš opravdani interes da nalog bude bezbedan.
@@ ZZPL, čl. 12 st. 1 t. 2 i 6, čl. 50. Zbirke users, passkeys, authAttempts.

## Kada kupujete
Uzimamo podatke za predračun, račun i ugovor: ime ili naziv firme, adresu, PIB, matični broj, šta ste kupili, iznos i datume. Uz porudžbinu piše koju ste verziju uslova prihvatili, a kod fizičkog lica i tekst saglasnosti sa vremenom kada je data.

Osnov je ugovor, a za račune i poslovne knjige zakon. Broj platne kartice ne dolazi do nas ni kada je plaćanje karticom uključeno: upisuje se na strani banke.
@@ ZZPL, čl. 12 st. 1 t. 2 i 3. Zakon o računovodstvu (SG RS 73/2019, 44/2021), čl. 28, rokovi čuvanja.

## Kada učite na Akademiji
Čuvamo koje ste obuke upisali, dokle ste stigli, odgovore i rezultate, pitanja koja postavite predavaču, prisustvo na terminima i izdate dokumente. To je potrebno da bi obuka radila i da bismo mogli da potvrdimo da ste je završili.

Ako je mesto platila Vaša firma, ona vidi samo da li ste obuku završili i Vaš ukupan rezultat. Odgovore i tok učenja ne vidi.

Ispit sa nadzorom snima kameru sa zvukom i ekran. O tome postoji [posebno obaveštenje](/pravno/nadzirani-ispit) i traži se poseban pristanak. Isti ispit može da se polaže i bez snimanja.
@@ ZZPL, čl. 12 st. 1 t. 1 (snimanje), t. 2 (obuka). Šta firma vidi: src/lib/academy/seat-results.ts.

## Imejl sa novostima
Šaljemo ga samo ako ste ga izričito tražili. Osnov je pristanak. Odjavite se vezom na dnu svake poruke ili u nalogu, i to važi odmah.
@@ ZZPL, čl. 12 st. 1 t. 1, čl. 15 (opoziv pristanka), čl. 37 st. 2 i 3. Zakon o elektronskoj trgovini, komercijalna poruka.

## Pretraga i brojanje poseta
Pitanje koje upišete u pretragu čuvamo da bismo videli koji tekst nedostaje, bez podatka ko je pitao.

Posete brojimo sopstvenim programom, na svom serveru, bez kolačića i bez podatka po kome bismo Vas prepoznali.

Šta otvarate dok ste prijavljeni pamtimo samo ako ste to uključili u nalogu. Kada isključite, zapis se briše. Bez toga ostaje samo oznaka posete koju ne možemo da povežemo sa Vama, najviše {{poseta_dana}} dana.

Kada pravite dokument bez naloga, brojimo koliko ste ih napravili, po oznaci pregledača i otisku adrese. Ono što upišete u dokument ne čuvamo.
@@ ZZPL, čl. 12 st. 1 t. 1 (pratnja u nalogu) i t. 6 (statistika, zaštita od zloupotrebe). Kod: searchQueries, userEvents, documentUses.

## Koliko dugo čuvamo
| Podatak | Rok |
| Upit koji nije postao posao, sa prilozima | {{upiti_meseci}} meseci |
| Nalog | Dok ga ne obrišete |
| Računi i isprave | 5 godina |
| Dnevnik i glavna knjiga | 10 godina |
| Porudžbina, ugovor i prihvaćeni uslovi | 5 godina, uz račun |
| Napredak i rezultati obuke | Dok imate nalog |
| Izdat sertifikat i potvrda | Trajno, da bi provera radila |
| Snimak ispita sa nadzorom | Do odluke, a najviše {{snimak_dana}} dana |
| Reklamacija | {{reklamacije_meseci}} meseca |
| Pitanje iz pretrage | {{pretrage_meseci}} meseci |
| Šta ste otvarali, ako ste to uključili | {{radnje_meseci}} meseci |
| Oznaka posete | {{poseta_dana}} dana |
| Brojanje napravljenih dokumenata | {{dokumenti_dana}} dana |
| Uređaj kome verujete | {{uredjaj_dana}} dana |
| Rezervna kopija | 14 dana |

Rok za isprave i knjige teče od poslednjeg dana poslovne godine na koju se odnose. Kada nešto obrišemo, u rezervnoj kopiji ostaje najviše još 14 dana.
@@ ZZPL, čl. 5 (ograničenje čuvanja), čl. 23 st. 2 t. 1. Zakon o računovodstvu, čl. 28. ZZP (SG RS 35/2026), čl. 63 (evidencija reklamacija najmanje dve godine). Rezervne kopije: docs/RUNBOOK.md. PREDLOG koji Veljko potvrđuje: sertifikat trajno, napredak dok postoji nalog.

## Ko još vidi podatke
Podatke ne prodajemo i ne dajemo za oglašavanje. Osim nas, do njih dolaze samo oni bez kojih usluga ne radi:
- Resend (Plus Five Five, Inc., Sjedinjene Američke Države) šalje naše imejl poruke. Vidi Vašu adresu i sadržaj poruke.
- Banka vidi uplatu, a Sistem elektronskih faktura račun koji izdajemo firmi.
- [PLACEHOLDER] predlog: kompanija kod koje je server, sa državom u kojoj se server nalazi.
- WhatsApp vidi ono što nam tamo sami napišete. Ako ne želite, pišite na imejl.
- Državni organ kada to traži na osnovu zakona.

Ako je lekcija snimak koji pušta BunnyWay d.o.o. (Slovenija, Evropska unija), ta kompanija vidi adresu sa koje se snimak gleda.
@@ ZZPL, čl. 23 st. 1 t. 5, čl. 45. Resend: resend.com/legal/dpa i /legal/subprocessors, pročitano 31.12.2026. Bunny: bunny.net/gdpr, pročitano istog dana. Server: Veljko upisuje.

## Prenos u druge države
Slovenija je članica Konvencije Saveta Evrope o zaštiti podataka, pa se smatra da pruža primereni nivo zaštite.

Resend obrađuje podatke u Sjedinjenim Američkim Državama. [PLACEHOLDER] predlog: prenos je neophodan da bismo Vam poslali poruku koju ste tražili ili koja je deo ugovora, a sa tom kompanijom imamo potpisan ugovor o obradi podataka sa standardnim klauzulama.
@@ ZZPL, čl. 64 st. 2 (članice Konvencije), čl. 65 (mere zaštite), čl. 69 st. 1 t. 2 i 3. Klauzule u ugovoru koji Resend nudi su klauzule Evropske komisije, a čl. 65 st. 2 t. 2 traži klauzule koje je izradio Poverenik. ZATO OVO MORA DA PROČITA PRAVNIK pre potvrde.

## Vaša prava
Možete da tražite:
- da Vam kažemo koje podatke imamo i da Vam pošaljemo kopiju
- da ispravimo ili dopunimo ono što nije tačno
- da obrišemo podatke koje više nemamo razlog ni obavezu da čuvamo
- da privremeno zastanemo sa obradom
- da podatke dobijete u obliku koji čita drugi program

Ako imate nalog, kopiju preuzimate sami na strani [Moji podaci](/nalog/podaci), i tu tražite brisanje naloga. U svim ostalim slučajevima pišite na [{{imejl}}](mailto:{{imejl}}). Odgovaramo bez odlaganja, a najkasnije za 30 dana, i to je besplatno.

Pristanak možete da povučete u svakom trenutku. To ne menja ono što je urađeno dok je važio.
@@ ZZPL, čl. 21 (rok od 30 dana, besplatno), čl. 26, 29, 30, 31, 36, čl. 15 st. 3 (opoziv).

## Pravo na prigovor
Kada podatke obrađujemo zbog svog opravdanog interesa, a ne zbog ugovora, zakona ili pristanka, možete da se usprotivite. To su zaštita prijave, brojanje poseta, pretraga i brojanje dokumenata. Prestajemo, osim ako pokažemo razlog koji je preči od Vašeg.

Na poruke sa novostima možete da se usprotivite uvek, bez razloga, i tada prestajemo odmah.
@@ ZZPL, čl. 37. Stav 4 traži da ovo stoji izričito i odvojeno od ostalog.

## Odluke koje donosi program
Nijednu odluku koja Vas pravno pogađa ne donosi program sam. Test ocenjuje računar po unapred poznatim odgovorima, a sumnju na ispitu sa nadzorom uvek razmatra čovek.
@@ ZZPL, čl. 38 i čl. 23 st. 2 t. 6.

## Mlađi od 15 godina
Sajt nije namenjen deci. Pristanak za obradu podataka može sam da da neko ko je navršio 15 godina, a za mlađe ga daje roditelj.
@@ ZZPL, čl. 16.

## Pritužba
Ako mislite da sa Vašim podacima ne postupamo kako treba, pišite nam. Možete i da podnesete pritužbu Povereniku za informacije od javnog značaja i zaštitu podataka o ličnosti: [www.poverenik.rs](https://www.poverenik.rs), office@poverenik.rs.
@@ ZZPL, čl. 82, čl. 23 st. 2 t. 4. Adresa: poverenik.rs/sr-yu/kontakt.html, pročitano 31.12.2026.

## Izmene
Kada nešto promenimo, ovde stoji nova verzija sa danom od kog važi, a stare ostaju dostupne ispod teksta. Ako promena traži Vaš pristanak, tražimo ga ponovo.
`;

export const COOKIES = `
# Kolačići
> Nema kolačića za praćenje ni za oglase. Zato nema ni prozora koji traži pristanak.

## Šta stavljamo
| Ime | Čemu služi | Koliko traje |
| konfirs_pismo | Pamti da li čitate latinicom ili ćirilicom | Godinu dana |
| payload-token | Drži Vas prijavljenim na svih pet sajtova | 7 dana, ili dok se ne odjavite |
| konfirs_cekanje | Čeka drugi korak prijave | 10 minuta |
| konfirs_uredjaj | Pamti uređaj kome ste odlučili da verujete | {{uredjaj_dana}} dana |
| konfirs_potvrda | Potvrda drugog koraka u administraciji, samo za nas | 10 minuta |
| konfirs-ponavljanje | Pitanja posle obuke, kada ih otvorite iz imejla | Dok ne završite |
| konfirs_dokumenti | Broji besplatno napravljene dokumente | {{dokumenti_dana}} dana |

Svi su naši i neophodni za ono što ste sami tražili. Prijava i pismo ne rade bez njih.
@@ Zakon o elektronskim komunikacijama (SG RS 35/2023), čl. 160 st. 4 i 5: pristanak nije potreban za ono što je neophodno za uslugu koju je korisnik izričito tražio. Za konfirs_dokumenti (brojanje) pravnik treba da potvrdi da spada u taj izuzetak. Spisak je proveren u kodu 31.12.2026.

## Šta ostaje u Vašem pregledaču
Neke stvari pregledač pamti kod Vas i ne šalje ih nama: nedovršen upitnik, izbor da li kupujete kao firma ili kao fizičko lice, izbor u kalendaru rokova i beleške u lekciji. Nestaju kada obrišete podatke sajta u pregledaču.
@@ Kod: localStorage u src/components.

## Brojanje poseta
Posete brojimo programom koji radi na našem serveru, ne stavlja kolačić i ne pamti Vašu adresu. Podatke ne delimo ni sa kim.
@@ Umami na sopstvenom serveru, docker-compose.yml.

## Kako da ih obrišete
U podešavanjima pregledača možete da obrišete ili zabranite kolačiće. Sajt možete da čitate i bez njih, a za prijavu su potrebni.
`;

export const COMPANY_FACTS = `
# Podaci o firmi
> Sve po čemu nas možete proveriti, na jednom mestu.

## Ko smo
| Podatak | Vrednost |
| Poslovno ime | {{firma}} |
| Sedište | {{adresa}} |
| Matični broj | {{mb}} |
| PIB | {{pib}} |
| Šifra delatnosti | {{delatnost}} |
| Imejl | {{imejl}} |

Firma je upisana u Registar privrednih subjekata koji vodi Agencija za privredne registre i u sistemu je PDV-a.
@@ Zakon o elektronskoj trgovini (SG RS 41/2009, 95/2013, 52/2019), čl. 6 st. 1 t. 1 do 4 i 7. PREDLOG: dodati broj potvrde o evidentiranju za PDV, jer ga t. 7 pominje.

## Dozvola za računovodstvene usluge
[PLACEHOLDER] predlog: Upisani smo u Registar pružalaca računovodstvenih usluga koji vodi Agencija za privredne registre, pod brojem ______, od ______. Dozvolu je izdala Komora ovlašćenih revizora. Upis možete da proverite na sajtu Agencije.
@@ Zakon o računovodstvu (SG RS 73/2019, 44/2021), čl. 16 do 18. Registar je javna knjiga (čl. 17 st. 5). Zakon o elektronskoj trgovini, čl. 6 st. 1 t. 4.

## Nadzor i strukovno udruženje
[PLACEHOLDER] predlog: Nadzor nad pružaocima računovodstvenih usluga vrši ministarstvo nadležno za finansije. Članovi smo ______ (naziv strukovne organizacije), čija pravila možete da pročitate na ______.
@@ Zakon o elektronskoj trgovini, čl. 6 st. 1 t. 5 i 6. Zakon o računovodstvu, čl. 56 govori o nadzoru Poreske uprave nad poslovnim knjigama. Ko nadzire pružaoce usluga PROVERITI pre potvrde.

## Cene
Uz svaku cenu piše da li je sa PDV-om ili bez njega. Kada kupuje fizičko lice, vidi konačnu cenu, sa PDV-om, pre nego što naruči.
@@ Zakon o elektronskoj trgovini, čl. 6 st. 2. ZZP (SG RS 35/2026), čl. 12 st. 1 t. 3.
`;

export const TERMS_OF_USE = `
# Uslovi korišćenja sajta
> Šta smete da radite sa onim što ovde nađete i na šta možete da se oslonite.

## Na šta se odnose
Važe za svih pet sajtova firme {{firma}}. Kupovina obuke, pretplata i Liro Business Apps imaju i svoje uslove, i oni tada imaju prednost.

## Tekstovi
Tekstovi objašnjavaju propise običnim rečima, i uz njih stoji kada su poslednji put pregledani. Napisani su za sve, pa ne mogu da uzmu u obzir okolnosti Vašeg slučaja. Pre odluke koja Vas košta proverite kod svog računovođe ili pišite nama.

Ako nađete grešku, javite nam. Ispravljamo je i pišemo kada je tekst dopunjen.

## Kalkulatori
Kalkulator računa po podacima koje upišete i po vrednostima koje važe za izabrani dan. Uz rezultat stoji po čemu je računato. Kada je neka vrednost još nepotvrđena, i to piše. Rezultat nije rešenje poreskog organa ni poreska prijava.

## Dokumenti koje sami pravite
Dokument nastaje iz odgovora koje upišete. Vi odgovarate za to da su tačni i da dokument odgovara Vašem slučaju. Pre potpisa ga pročitajte, a kada je ulog veliki, dajte ga advokatu.

Ono što upišete ne čuvamo, pa napravljeni dokument sačuvajte kod sebe.
@@ Kod: documentUses čuva samo broj, bez sadržaja.

## Nalog
Nalog je Vaš i ne deli se. Čuvajte lozinku i drugi korak prijave. Ako mislite da je neko drugi ušao, promenite lozinku i javite nam.

Nalog možete da obrišete kada želite. Mi ga zatvaramo samo ako se koristi za ono što je u sledećem članu zabranjeno, i tada Vam pišemo zašto. Ono što ste platili a niste iskoristili rešavamo po uslovima te kupovine.

## Šta nije dozvoljeno
- da neko drugi koristi Vaš nalog ili plaćeno gradivo
- da se sadržaj automatski preuzima u celini
- da se pokušava ulazak u tuđe podatke ili ometanje rada sajta
- da se nama šalje tuđ dokument bez prava na to

## Čiji je sadržaj
Tekstovi, crteži, lekcije i dokumenti su autorska dela. Smete da ih čitate, odštampate za sebe i citirate uz ime izvora i vezu. Za objavljivanje celog teksta ili njegovu upotrebu u obuci potrebna je naša pisana dozvola.

Obrazac koji sami popunite možete da koristite u svom poslovanju bez ograničenja.
@@ Zakon o autorskom i srodnim pravima (SG RS 104/2009 i kasnije izmene), citiranje čl. 49, lična upotreba čl. 46. Čitan je tekst sa pravne baze, ne sa sajta Službenog glasnika.

## Javni podaci
Kursnu listu, spisak neaktivnih računa i podatke o firmama preuzimamo od Narodne banke Srbije i Agencije za privredne registre. Uz njih piše odakle su i od kog su dana. Za ono što ima pravnu težinu merodavan je izvor.

## Kada sajt ne radi
Trudimo se da radi stalno. Kada ga popravljamo ili dopunjavamo, može kratko da stane. Ako zbog toga ne možete da koristite nešto što ste platili, za to vreme produžavamo pristup.
@@ PREDLOG koji Veljko potvrđuje: produženje pristupa za vreme prekida.

## Pravo i sud
Važi pravo Republike Srbije. Fizičko lice zadržava svako pravo koje mu daje zakon, šta god ovde pisalo, i spor može da reši i [bez suda](/pravno/reklamacije).
@@ ZZP (SG RS 35/2026): prava potrošača se ne mogu isključiti ugovorom.
`;

export const GENERAL_TERMS = `
# Opšta pravila poslovanja
> Pravila za firme sa kojima radimo knjigovodstvo i savetovanje.

## Šta u ovom tekstu još nedostaje
[PLACEHOLDER] Tekst šalje Veljko. Da bi strana mogla da se objavi, potrebno je da piše:
- na koje se usluge pravila odnose
- kako se prihvata ponuda i od kog trenutka postoji ugovor
- šta klijent dostavlja, do kog dana u mesecu i na koji način
- šta biva kada dokument kasni ili nije tačan
- račun poslednjeg dana u mesecu, rok od 10 dana i zakonska zatezna kamata
- kada i kako se menja cena
- poverljivost
- kome pripadaju radni papiri
- otkazni rok od 30 dana i predaja knjiga
- kako se ulaže prigovor
- merodavno pravo i sud

Ograničenje odgovornosti se ne upisuje.
@@ Brief runde 13, tačka 1. Tekst stiže u rundi 14.
`;
