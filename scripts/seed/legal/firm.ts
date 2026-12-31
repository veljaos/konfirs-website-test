/**
 * The forms Konfirs signs or keeps, empty. A filled one lives only in the
 * admin: nothing here names a client, a colleague or a server.
 */
export const CLIENT_CONTRACT = `
# Ugovor o pružanju računovodstvenih usluga
## Šta nedostaje
[PLACEHOLDER] Tekst ugovora šalje Veljko, u rundi 14. Kada stigne, upisuje se ovde kao obrazac.

Ugovor mora da bude pisan, a Konfirs upisan u Registar pružalaca računovodstvenih usluga.
@@ Zakon o računovodstvu (SG RS 73/2019, 44/2021), čl. 16 st. 1.
~ Za Konfirs
~ Za klijenta
`;

export const CLIENT_DPA = `
# Ugovor o obradi podataka sa klijentom
> Zaključuju {{klijent}} kao rukovalac i Konfirs d.o.o. Beograd kao obrađivač. Prilog je uz Ugovor o pružanju računovodstvenih usluga od ____________.
## Predmet
Obrađivač za rukovaoca vodi poslovne knjige, obračunava zarade i podnosi prijave. Obrada traje koliko i osnovni ugovor.

Vrste lica: zaposleni i bivši zaposleni, osnivači, kupci i dobavljači koji su fizička lica. Vrste podataka: ime, matični broj, adresa, račun u banci, zarada i naknade, podaci o prijavi na osiguranje i, kada ih propis traži, podaci o bolovanju i izdržavanim licima.
@@ ZZPL (SG RS 87/2018), čl. 45 st. 3. Podaci o zdravlju: čl. 17.
## Uputstva
Podaci se obrađuju samo po pisanim uputstvima rukovaoca, osim kada zakon traži drugačije. Uputstvo može da se da i imejlom. Ako je protivno zakonu, obrađivač to kaže odmah.
@@ ZZPL, čl. 45 st. 4 t. 1 i st. 5.
## Poverljivost i zaštita
Pristup imaju samo zaposleni koji rade za rukovaoca i koji su potpisali izjavu o čuvanju tajne. Dokumenti se razmenjuju preko zaštićene veze, uređaji su šifrovani, a pristup traži dva koraka.
@@ ZZPL, čl. 45 st. 4 t. 2 i 3, čl. 50. Spisak mera Veljko proverava pre potpisa.
## Dalji obrađivači
Rukovalac dozvoljava korišćenje obrađivača sa spiska koji je prilog ovog ugovora. Novog obrađivač najavljuje najmanje 15 dana ranije, i rukovalac može da se usprotivi.
@@ ZZPL, čl. 45 st. 2 i 7. PREDLOG: 15 dana.
## Pomoć i povreda podataka
Obrađivač pomaže rukovaocu da odgovori na zahteve zaposlenih i drugih lica. Povredu podataka javlja bez odlaganja, a najkasnije za 24 sata od saznanja.
@@ ZZPL, čl. 45 st. 4 t. 5 i 6, čl. 52 st. 3.
## Provera
Rukovalac može da proveri kako se podaci čuvaju, uz najavu, u radno vreme.
@@ ZZPL, čl. 45 st. 4 t. 8.
## Kraj
Kada se osnovni ugovor završi, obrađivač predaje knjige i isprave rukovaocu i briše kopije, osim onih koje mora da čuva po zakonu. O predaji se pravi zapisnik.
@@ ZZPL, čl. 45 st. 4 t. 7. Rokovi čuvanja: Zakon o računovodstvu, čl. 28. Sprečavanje pranja novca (SG RS 113/2017 i izmene): i pružalac računovodstvenih usluga čuva svoju dokumentaciju.
~ Rukovalac
~ Obrađivač
`;

export const JOB_ORDER = `
# Ponuda i nalog za posao van knjigovodstva
> Broj ____ od ____________. Naručilac: ____________________, PIB ____________.
## Posao
Šta se radi: ________________________________.

Šta naručilac dobija na kraju: ________________________________.

Šta ne ulazi u cenu: ________________________________.
## Rok
Posao počinje kada stigne potpisan nalog i sve sa spiska ispod, a završava se za ____ radnih dana.

Naručilac dostavlja: ________________________________.
## Cena i plaćanje
Cena je ____________ dinara, bez PDV-a. Račun se izdaje kada se posao preda i plaća se za 10 dana. Posle roka teče zakonska zatezna kamata.
@@ Zakon o obligacionim odnosima, zatezna kamata. Zakon o rokovima izmirenja novčanih obaveza u komercijalnim transakcijama (SG RS 119/2012 i izmene).
## Izmena
Ako se u toku rada pokaže da treba više, javljamo pre nego što nastavimo. Dodatni posao se radi tek kada ga naručilac potvrdi pisano.
## Prihvatanje
Ponuda važi 15 dana. Prihvata se potpisom ili odgovorom na imejl u kome piše da se ponuda prihvata.
@@ Zakon o obligacionim odnosima, ponuda i prihvatanje. PREDLOG: 15 dana.
~ Za Konfirs
~ Naručilac
`;

export const SECRECY = `
# Ugovor o poverljivosti
> Zaključuju Konfirs d.o.o. Beograd i ____________________.
## Šta je poverljivo
Sve što jedna strana sazna o poslovanju druge, bez obzira na oblik, osim onoga što je već javno, što je primalac znao ranije ili što je dobio od nekoga ko je smeo da ga da.
@@ Zakon o zaštiti poslovne tajne (SG RS 53/2021). PROVERITI pre potvrde: tekst zakona nije čitan 31.12.2026.
## Šta se sme
Podaci se koriste samo za ____________________. Smeju da ih vide ljudi kojima su za to potrebni i koji su se obavezali na isto.
## Kada mora da se otkrije
Ako državni organ na osnovu zakona traži podatak, strana sme da ga da. Pre toga, ako zakon dozvoljava, obaveštava drugu.
## Trajanje
Obaveza traje dok traje saradnja i još 5 godina. Za lične podatke traje bez roka.
@@ PREDLOG koji Veljko potvrđuje: 5 godina.
## Kraj
Na zahtev se dokumenta vraćaju ili brišu, i to se potvrđuje pisano. Ko prekrši obavezu, odgovara za štetu po zakonu.
@@ Zakon o obligacionim odnosima, naknada štete.
~ Za Konfirs
~ Druga strana
`;

export const OFFICE_HANDOVER = `
# Ugovor o predaji kancelarije
> Zaključuju Konfirs d.o.o. Beograd kao preuzimalac i ____________________ kao predavalac.
## Predmet
Predavalac prestaje da vodi knjige za klijente sa spiska u prilogu i preporučuje im Konfirs. Klijent nije predmet prodaje: prelazi samo ako to sam želi i potpiše ugovor sa Konfirsom.
@@ Zakon o obligacionim odnosima, ustupanje ugovora traži pristanak druge strane. Zakon o računovodstvu, čl. 16: ugovor je sa klijentom.
## Kako se klijent obaveštava
Obe strane zajedno pišu svakom klijentu. Do pristanka klijenta predavalac ne predaje njegove knjige ni podatke.
@@ ZZPL (SG RS 87/2018), čl. 5 i 45: obrađivač daje podatke samo po uputstvu rukovaoca.
## Predaja
Za svakog klijenta se predaju knjige, isprave, prijave i pristupi, po zapisniku. U zapisniku piše do kog dana je knjiženo i šta nije završeno.
## Naknada
[PLACEHOLDER] predlog: iznos ili procenat od naplaćene naknade klijenata koji su prešli, za koliko meseci i kada se plaća.
@@ Odlučuje Veljko.
## Greške iz ranijeg perioda
Za posao do dana predaje odgovara predavalac, a posle toga Konfirs. Predavalac još 6 meseci odgovara na pitanja o tom periodu.
@@ PREDLOG koji Veljko potvrđuje: 6 meseci.
## Poverljivost
O klijentima i uslovima ovog ugovora strane ćute i kada se posao završi.
~ Predavalac
~ Za Konfirs
`;

export const STATEMENT_CONSENT = `
# Saglasnost za izjavu klijenta
> Daje je ____________________, u ime ____________________.
## Na šta pristajem
Pristajem da Konfirs na svojim sajtovima objavi moju izjavu: „________________________________”

Uz nju mogu da stoje: ime i prezime, funkcija i naziv firme. (Precrtajte ono što ne želite.)
@@ ZZPL (SG RS 87/2018), čl. 12 st. 1 t. 1, čl. 15.
## Istinitost
Izjava je moja i tačna. Za nju nisam ništa dobio ni dobila.
@@ ZZP (SG RS 35/2026), nepoštena poslovna praksa: lažne ili nagrađene preporuke.
## Trajanje
Saglasnost traje dok je ne povučem. Povlačim je porukom na office@konfirs.com, i izjava se skida za najviše 5 radnih dana. Povlačenje ne utiče na saradnju.
@@ ZZPL, čl. 15 st. 3. PREDLOG: 5 radnih dana.
~ Ime, datum i potpis
`;

export const PHOTO_CONSENT = `
# Saglasnost za fotografiju
> Daje je ____________________, zaposlen u firmi Konfirs d.o.o. Beograd.
## Na šta pristajem
Pristajem da Konfirs na svojim sajtovima, uz moje ime i zvanje, objavi fotografiju snimljenu ____________. Za drugu upotrebu, na primer oglas, traži se nova saglasnost.
@@ ZZPL (SG RS 87/2018), čl. 12 st. 1 t. 1. Pravo na sopstveni lik: Zakon o obligacionim odnosima i sudska praksa.
## Dobrovoljno
Znam da ne moram da pristanem i da to ne utiče na moj posao. Bez fotografije na strani tima stoje samo ime i zvanje.
@@ ZZPL, čl. 15 st. 4: pristanak zaposlenog je valjan samo ako je zaista slobodan.
## Trajanje
Saglasnost traje dok radim u firmi ili dok je ne povučem. Fotografija se tada skida za najviše 5 radnih dana.
@@ ZZPL, čl. 15 st. 3. PREDLOG: 5 radnih dana.
~ Ime, datum i potpis
`;

export const PROCESSING_RECORD = `
# Evidencija radnji obrade
> Rukovalac: Konfirs d.o.o. Beograd, Timočka 22, Beograd, office@konfirs.com. Evidencija se čuva trajno i pokazuje Povereniku na zahtev.
## Upiti i ponude
| Pitanje | Odgovor |
| Svrha | Odgovor na upit i priprema ponude |
| Osnov | Radnje pre ugovora, čl. 12 st. 1 t. 2 |
| Čiji podaci | Ko nam piše |
| Koji podaci | Ime, imejl, firma, PIB, poruka, prilozi |
| Ko ih vidi | Zaposleni koji odgovaraju, Resend |
| Druga država | Sjedinjene Američke Države, za imejl |
| Rok | {{upiti_meseci}} meseci ako upit nije postao posao |
@@ ZZPL (SG RS 87/2018), čl. 47 st. 1. Zbirka leads.
## Nalozi
| Pitanje | Odgovor |
| Svrha | Prijava i bezbednost naloga |
| Osnov | Ugovor, čl. 12 st. 1 t. 2, i opravdani interes, t. 6 |
| Čiji podaci | Korisnici sajta |
| Koji podaci | Ime, imejl, firma, otisak lozinke, drugi faktor, uređaji, otisak adrese pri prijavi |
| Ko ih vidi | Administrator, Resend za poruke |
| Druga država | Sjedinjene Američke Države, za imejl |
| Rok | Dok nalog postoji |
@@ Zbirke users, passkeys, authAttempts.
## Porudžbine, računi i odustanci
| Pitanje | Odgovor |
| Svrha | Prodaja, naplata i poslovne knjige |
| Osnov | Ugovor, t. 2, i zakon, t. 3 |
| Čiji podaci | Kupci i osobe koje naručuju za firmu |
| Koji podaci | Ime ili firma, adresa, PIB, iznosi, prihvaćeni uslovi, saglasnosti |
| Ko ih vidi | Zaposleni, banka, Sistem elektronskih faktura, Poreska uprava |
| Druga država | Ne |
| Rok | Isprave 5 godina, dnevnik i glavna knjiga 10 godina |
@@ Zakon o računovodstvu (SG RS 73/2019, 44/2021), čl. 28. Zbirke orders, invoices, withdrawals.
## Obuke i sertifikati
| Pitanje | Odgovor |
| Svrha | Izvođenje obuke i potvrda da je završena |
| Osnov | Ugovor, t. 2, a za javnu proveru opravdani interes, t. 6 |
| Čiji podaci | Polaznici |
| Koji podaci | Napredak, odgovori, rezultati, prisustvo, ime na dokumentu |
| Ko ih vidi | Predavač, administrator, firma samo završetak i ukupan rezultat, svako ko ima broj dokumenta podatke sa strane provere |
| Druga država | Ne, osim snimka lekcije kada ga pušta BunnyWay iz Slovenije |
| Rok | Napredak dok nalog postoji, sertifikat trajno |
@@ Zbirke enrolments, testAttempts, certificates.
## Nadzirani ispiti
| Pitanje | Odgovor |
| Svrha | Provera da je ispit rađen samostalno |
| Osnov | Pristanak, čl. 12 st. 1 t. 1 |
| Čiji podaci | Polaznici koji su izabrali ispit sa nadzorom |
| Koji podaci | Slika i zvuk kamere, snimak ekrana, fotografija, događaji |
| Ko ih vidi | Predavač te obuke i administrator, sa zapisom gledanja |
| Druga država | Ne |
| Rok | Do odluke, najviše {{snimak_dana}} dana |
@@ Procena uticaja je poseban dokument. Zbirka testAttempts i šifrovani fajlovi.
## Novosti
| Pitanje | Odgovor |
| Svrha | Slanje tekstova onome ko ih je tražio |
| Osnov | Pristanak, t. 1 |
| Čiji podaci | Prijavljeni za novosti |
| Koji podaci | Imejl, vreme pristanka |
| Ko ih vidi | Zaposleni, Resend |
| Druga država | Sjedinjene Američke Države |
| Rok | Do odjave |
## Rad sajta
| Pitanje | Odgovor |
| Svrha | Pretraga, brojanje poseta, zaštita od zloupotrebe |
| Osnov | Opravdani interes, t. 6, a za pratnju u nalogu pristanak, t. 1 |
| Čiji podaci | Posetioci |
| Koji podaci | Pitanje bez imena, oznaka posete, broj napravljenih dokumenata, otisak adrese |
| Ko ih vidi | Zaposleni |
| Druga država | Ne |
| Rok | Pitanje {{pretrage_meseci}} meseci, oznaka {{poseta_dana}} dana, pratnja {{radnje_meseci}} meseci |
@@ Zbirke searchQueries, userEvents, documentUses.
## Reklamacije
| Pitanje | Odgovor |
| Svrha | Rešavanje i zakonska evidencija |
| Osnov | Zakon, t. 3 |
| Čiji podaci | Kupci koji su podneli reklamaciju |
| Koji podaci | Ime, imejl, opis, zahtev, odluka, datumi |
| Ko ih vidi | Zaposleni, inspekcija na zahtev |
| Druga država | Ne |
| Rok | {{reklamacije_meseci}} meseca |
@@ ZZP (SG RS 35/2026), čl. 63.
## Zaposleni
[PLACEHOLDER] predlog: podaci o zaposlenima u firmi vode se van sajta. Veljko upisuje svrhu, podatke, ko ih vidi i rok. Isplatne liste se čuvaju trajno.
@@ Zakon o računovodstvu, čl. 28. Zakon o evidencijama u oblasti rada: PROVERITI.
## Knjige klijenata
[PLACEHOLDER] predlog: posebna evidencija koju Konfirs vodi kao obrađivač, po klijentu, van sajta.
@@ ZZPL, čl. 47 st. 4.
## Kako su podaci zaštićeni
Prenos je šifrovan. Prijava traži dva koraka. Lozinke se čuvaju kao otisak, ključevi i snimci ispita šifrovano. Pristup snimku se beleži. Rezervna kopija se pravi svake noći i čuva 14 dana. Podaci se posle isteka roka brišu sami.
@@ ZZPL, čl. 47 st. 1 t. 7 i čl. 50. docs/RUNBOOK.md.
`;

export const IMPACT_ASSESSMENT = `
# Procena uticaja za nadzirani ispit
> Radi se pre prvog nadziranog ispita. Dok nije potvrđena, takav ispit na sajtu ne može da počne.
## Šta se radi
Tokom ispita se snimaju slika i zvuk kamere i ceo ekran, uzima se jedna fotografija i beleže događaji. Program u pregledaču polaznika prati da li je u kadru jedno lice i da li gleda u ekran. Predavač pregleda označena mesta i odlučuje.

Pogađa samo polaznike koji izaberu ispit sa nadzorom, ne više od nekoliko stotina godišnje.
@@ ZZPL (SG RS 87/2018), čl. 54 st. 6 t. 1. Broj polaznika Veljko ispravlja prema planu.
## Da li procena mora
Snimanje čoveka u njegovom domu, uz program koji ga posmatra, može da bude visok rizik i kada nije na listi Poverenika. Zato je radimo.
@@ ZZPL, čl. 54 st. 1, 4 i 5. PROVERITI: Odluka Poverenika o listi radnji obrade za koje se vrši procena uticaja.
## Da li je neophodno
Svrha je da sertifikat vredi onome kome se pokaže. Blaže mere su razmotrene: ispit bez nadzora ne pokazuje ko ga je radio, a pitanja iz veće baze samo smanjuju prepisivanje. Zato nadzor imaju samo završni ispiti na kojima je to važno, a svako može da izabere ispit bez snimanja.

Uzima se najmanje što svrsi služi: niska rezolucija, bez prepoznavanja lica, kratak rok.
@@ ZZPL, čl. 54 st. 6 t. 2, čl. 5 st. 1 t. 3.
## Rizici i mere
| Rizik | Verovatnoća i težina | Šta radimo |
| Snimak vidi neko ko ne treba | Mala, teška | Šifrovan fajl, pristup za dvoje ljudi, zapis svakog gledanja |
| Snimi se neko drugi iz kuće ili tuđ dokument | Srednja, srednja | Upozorenje pre početka, ispit bez snimanja, brisanje čim nema sumnje |
| Neko bude nepravedno označen | Srednja, srednja | Program ne odlučuje, polaznik se sasluša, prigovor rešava druga osoba |
| Osoba sa invaliditetom ne može da ispuni uslove | Srednja, teška | Drugi način polaganja bez troška |
| Snimak ostane predugo | Mala, srednja | Program ga briše, najviše {{snimak_dana}} dana |
| Pristanak nije slobodan jer plaća poslodavac | Srednja, srednja | Ista cena i isti sertifikat bez snimanja, poslodavac ne zna kako je polagano |
@@ ZZPL, čl. 54 st. 6 t. 3 i 4.
## Zaključak
[PLACEHOLDER] predlog: Uz ove mere preostali rizik nije visok, pa mišljenje Poverenika nije potrebno. Ako Veljko ili pravnik misli drugačije, traži se mišljenje pre prvog ispita, a rok je 60 dana.
@@ ZZPL, čl. 55 st. 1 i 4.
## Kada se ponavlja
Jednom godišnje i pre svake promene u tome šta se snima, ko gleda i koliko se čuva.
@@ ZZPL, čl. 54, poslednji stav.
~ Procenu uradio, datum i potpis
`;

export const BREACH = `
# Postupak kod povrede podataka
> Jedna strana. Odštampajte je i držite na vidnom mestu.
## Šta je povreda
Podatak je izgubljen, obrisan, ukraden ili ga je video neko ko ne sme. Primer: imejl poslat pogrešnoj osobi, izgubljen računar, tuđa prijava na nalog.
@@ ZZPL (SG RS 87/2018), čl. 4, definicija povrede.
## Prvih 72 sata
| Kada | Ko | Šta |
| Odmah | Ko je primetio | Javi Veljku, ne briše ništa, zapiše vreme |
| Do 2 sata | [PLACEHOLDER] predlog: osoba koja održava server | Zatvara pristup, menja lozinke i ključeve, čuva zapise |
| Do 24 sata | Veljko | Utvrđuje čiji su podaci, koliko ih je i šta može da se desi |
| Do 24 sata | Veljko | Javlja klijentu ako su podaci njegovi |
| Do 72 sata | Veljko | Šalje obaveštenje Povereniku, ako postoji rizik za ljude |
| Bez odlaganja | Veljko | Piše ljudima čiji su podaci, ako je rizik visok |
| Posle | Svi | Upisuju šta se dogodilo i šta se menja |

Rok od 72 sata teče od saznanja, i vikendom. Ako se probije, u obaveštenju piše zašto.
@@ ZZPL, čl. 52 st. 1 do 3 i čl. 53.
## Šta piše u obaveštenju Povereniku
- šta se dogodilo, koje vrste podataka, približno koliko ljudi i podataka
- koga da kontaktiraju
- šta može da se desi
- šta je preduzeto

Ako nešto još ne znate, pošaljite ono što znate i dopunite. Obrazac je na sajtu Poverenika.
@@ ZZPL, čl. 52 st. 4, 5 i 9.
## Kada se ne javlja
Kada nema rizika za ljude, na primer kada je izgubljen računar šifrovan. I tada se povreda upisuje.
@@ ZZPL, čl. 52 st. 1, 6 i 7.
## Zapis
Datum: ________. Šta: ________________. Koliko ljudi: ________. Šta je urađeno: ________________. Poverenik obavešten: da / ne, zašto: ________________.
`;

export const PROCESSORS = `
# Spisak obrađivača
> Kompanije koje za Konfirs obrađuju lične podatke preko sajta. Proverava se jednom godišnje i kada se nešto promeni.
## Spisak
| Kompanija | Država | Šta radi | Ugovor |
| Plus Five Five, Inc. (Resend) | Sjedinjene Američke Države | Šalje imejl | resend.com/legal/dpa, prihvata se uz uslove korišćenja |
| BunnyWay d.o.o. (bunny.net) | Slovenija | Pušta snimke lekcija, samo ako se uključi | Ugovor stoji u njihovoj administraciji |
| [PLACEHOLDER] predlog: kompanija kod koje je server | ____________ | Server, baza i fajlovi | ____________ |
| [PLACEHOLDER] predlog: mesto gde se čuva druga rezervna kopija | ____________ | Rezervna kopija | ____________ |
@@ ZZPL (SG RS 87/2018), čl. 45 i 47. Strane kompanija pročitane 31.12.2026.
## Ko nije obrađivač
Banka, Sistem elektronskih faktura, Narodna banka, Agencija za privredne registre i WhatsApp obrađuju podatke za sebe, po svojim pravilima. Google i Bing dobijaju samo adrese javnih strana.
## Dalji obrađivači kompanije Resend
Na njihovom spisku od 9. decembra 2026. su i Amazon Web Services, Cloudflare, Google, Datadog i drugi, svi u Sjedinjenim Američkim Državama. Izmene javljaju najmanje 14 dana ranije.
@@ resend.com/legal/subprocessors, resend.com/legal/dpa tačka 4.2, pročitano 31.12.2026.
## Šta treba uraditi
- uključiti Bunny samo ako zatreba, i tada potpisati njihov ugovor
- sačuvati primerak ugovora sa kompanijom Resend
- sa pravnikom proveriti osnov za prenos u Sjedinjene Američke Države
@@ ZZPL, čl. 64, 65 i 69.
`;
