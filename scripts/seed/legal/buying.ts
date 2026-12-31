/**
 * What a buyer reads: complaints, withdrawal, trainings and exams.
 *
 * ZZP is the Consumer Protection Act, SG RS 35/2026.
 */
export const COMPLAINTS = `
# Reklamacije
> Ako nešto što ste kupili nije onako kako je ugovoreno, javite nam. Odgovaramo za najviše 8 dana.

## Kako se podnosi
Reklamaciju možete da podnesete na jedan od ova tri načina:
- obrascem na dnu ove strane
- imejlom na [{{imejl}}](mailto:{{imejl}})
- poštom ili lično, na adresu {{adresa}}

Napišite šta ste kupili, šta nije u redu i šta tražite. Priložite račun, predračun ili drugi dokaz o kupovini, na primer izvod sa uplatom.
@@ ZZP (SG RS 35/2026), čl. 63: reklamacija pisano, elektronski ili usmeno, uz račun ili drugi dokaz o kupovini.

## Šta možete da tražite
Možete da tražite da nedostatak otklonimo. Ako to nije moguće, ako ne uspemo ili ako bi za Vas bilo naročito neugodno, možete da tražite nižu cenu ili da raskinete ugovor i dobijete novac nazad.

Kod raskida ugovora koji traje vraćamo deo cene za vreme u kome usluga nije bila kako treba i za neiskorišćeno vreme. Novac vraćamo za najviše 14 dana, istim putem kojim ste platili i bez naknade.
@@ ZZP, čl. 80 do 82 i 84 (digitalni sadržaj i usluga), čl. 102 (usluge).

## Šta mi radimo i kada
| Korak | Rok |
| Potvrda da smo primili, sa brojem reklamacije | Bez odlaganja |
| Odgovor, sa odlukom i predlogom | Najviše 8 dana od prijema |
| Rešenje | Najviše 15 dana od podnošenja |

U odgovoru piše da li prihvatamo reklamaciju, šta kažemo na Vaš zahtev i šta predlažemo, sa rokom. Ako je odbijamo, piše zašto.

Sa predlogom treba da se saglasite. Za to imate 3 dana od kada ga primite, i dok čekamo Vaš odgovor rok za rešenje ne teče. Ako se ne javite, smatra se da se niste saglasili.

Rok za rešenje možemo da produžimo samo jednom i samo uz Vašu saglasnost. Utvrđivanje nedostatka ne naplaćujemo.
@@ ZZP, čl. 63: rok od 8 dana, rok od 15 dana, zastoj roka, izjašnjenje za 3 dana, jedno produženje, zabrana naplate utvrđivanja nesaobraznosti.

## Evidencija
Reklamacije vodimo u posebnoj evidenciji, koju čuvamo {{reklamacije_meseci}} meseca. U njoj su Vaše ime, datum, opis, zahtev, naša odluka i datumi po kojima se vidi da smo ispoštovali rokove.
@@ ZZP, čl. 63: evidencija najmanje dve godine od podnošenja. ZZPL, čl. 12 st. 1 t. 3.

## Rešavanje bez suda
Ako odgovorom niste zadovoljni, spor možete da rešite i bez suda, pred telom za vansudsko rešavanje potrošačkih sporova. Spisak tih tela vodi i objavljuje ministarstvo nadležno za zaštitu potrošača. Zakon nas obavezuje da u tom postupku učestvujemo.

Postupak možete da pokrenete tek pošto ste nam podneli reklamaciju. Traje najviše 90 dana. Pravo na sud Vam ostaje.
@@ ZZP, čl. 171 do 173. Adresa spiska: sajt ministarstva 31.12.2026. nije odgovorio, pa vezu treba dodati pre potvrde.

## Kada kupuje firma
Ova strana važi za fizička lica. Firma prigovor šalje na istu adresu, a prava joj proizlaze iz ugovora i zakona koji uređuje obligacije.
@@ Zakon o obligacionim odnosima. Potrošač je fizičko lice koje kupuje van svoje delatnosti: ZZP, definicije.
`;

export const WITHDRAWAL_PAGE = `
# Pravo na odustanak
> Ako ste kupili kao fizičko lice preko sajta, imate {{odustanak_dana}} dana da se predomislite.

## Ko ima ovo pravo
Fizičko lice koje je preko sajta kupilo obuku ili pretplatu za sebe. Firma i preduzetnik koji kupuje za svoj posao nemaju ovo pravo, pa za njih važe [uslovi za firme](/pravno/uslovi-obuka-za-firme).
@@ ZZP (SG RS 35/2026), čl. 29 st. 1.

## Kako se odustaje
U roku od {{odustanak_dana}} dana od dana kupovine pošaljite izjavu da odustajete. Razlog ne navodite. Izjavu možete da pošaljete:
- na strani [Odustanak od kupovine](https://akademija.konfirs.com/odustanak)
- imejlom na [{{imejl}}](mailto:{{imejl}})
- poštom na adresu {{adresa}}

Propisani obrazac dobijate uz ugovor, a može da se popuni i na toj strani. Nije obavezan: dovoljna je svaka jasna izjava. Važno je da je pošaljete u roku, ne kada stigne. Prijem potvrđujemo odmah, imejlom.
@@ ZZP, čl. 29 st. 2, 3 i 5, čl. 30 st. 1. Obrazac: pravilnik iz SG RS 82/2026.

## Kada rok istekne kasnije
Ako Vas o ovom pravu nismo obavestili kako zakon traži, rok se produžava za {{odustanak_meseci}} meseci. Ako Vas obavestimo u međuvremenu, {{odustanak_dana}} dana teče od tog obaveštenja.
@@ ZZP, čl. 30 st. 6 i 7.

## Kada se novac vraća
Vraćamo sve što ste platili, bez odlaganja, a najkasnije {{povracaj_dana}} dana od prijema izjave, istim putem kojim ste platili. Naknade nema.
@@ ZZP, čl. 35 st. 1 i 3.

## Ako ste tražili da počnemo odmah
Pre isteka roka počinjemo samo ako to izričito tražite, i to pre kupovine. Tada je ovako:
| Šta ste kupili | Šta biva |
| Snimljena obuka, kada se pristup otvori | Pravo na odustanak prestaje, i to ste potvrdili |
| Obuka uživo koja još traje | Plaćate srazmerni deo za ono što je održano |
| Obuka uživo koja je održana u celini | Pravo prestaje |
| Pretplata | Plaćate srazmerni deo za dane do odustanka |

Ako ne tražite da počnemo odmah, pristup se otvara kada rok istekne i do tada ne dugujete ništa.
@@ ZZP, čl. 32 st. 3 i 8, čl. 36 st. 6 do 8, čl. 38 t. 1 i 13.

## Posle odustanka
Smatra se da ugovor nije ni zaključen. Pristup gradivu se zatvara i ne smete dalje da ga koristite ni da ga date drugome.
@@ ZZP, čl. 34 i čl. 36 poslednji stav.
`;

export const TRAINING_TERMS = `
# Uslovi obuka za fizička lica
> Šta kupujete kada kupite obuku za sebe, kako se plaća i šta biva ako se nešto promeni.

## Ko sa kim ugovara
Prodavac je {{firma}}, {{adresa}}, matični broj {{mb}}, PIB {{pib}}, imejl {{imejl}}. Kupac je fizičko lice koje obuku kupuje za sebe. Ako mesto plaća firma, važe [uslovi za firme](/pravno/uslovi-obuka-za-firme).
@@ ZZP (SG RS 35/2026), čl. 12 st. 1 t. 2, čl. 27 st. 1 t. 1.

## Šta kupujete
Na strani obuke pre kupovine piše šta ćete umeti kada završite, koliko obuka traje, da li je snimljena ili uživo, sa datumima, kako se završava, koji dokument dobijate i dokle Vam je gradivo otvoreno. To je deo ugovora.

Mesto je samo Vaše i ne prenosi se na drugog.
@@ ZZP, čl. 12 st. 1 t. 1 i st. 2 t. 1, čl. 12 poslednja tri stava (podaci su deo ugovora).

## Šta Vam treba
Računar, tablet ili telefon sa novijim pregledačem i vezom sa internetom. Za ispit sa nadzorom potreban je računar sa kamerom i mikrofonom i pregledač Chrome ili Edge. Ako takav ispit postoji, na strani obuke to piše pre kupovine.
@@ ZZP, čl. 12 st. 2 t. 3 i 4 (funkcionalnost i kompatibilnost), čl. 78 st. 4.

## Cena i plaćanje
Vidite konačnu cenu, sa PDV-om. Drugih troškova nema. Plaća se po predračunu, na račun, ili skeniranjem koda u bankarskoj aplikaciji. Porudžbinu šaljete dugmetom na kome piše da time preuzimate obavezu da platite.

Ugovor dobijate imejlom, zajedno sa obaveštenjem o pravu na odustanak i obrascem.
@@ ZZP, čl. 12 st. 1 t. 3 i 4, čl. 32 st. 2, 4 i 5.

## Kada se pristup otvara
Istog radnog dana kada uplata legne, ako ste tražili da počnemo odmah. Ako niste, pristup se otvara kada istekne rok od {{odustanak_dana}} dana za odustanak. Obuka uživo počinje po rasporedu.
@@ ZZP, čl. 32 st. 3 i 8, čl. 73.

## Odustanak
Imate {{odustanak_dana}} dana da se predomislite bez razloga. Sve o tome je na strani [Pravo na odustanak](/pravno/pravo-na-odustanak).
@@ ZZP, čl. 29.

## Ako mi nešto promenimo
Ako termin uživo mora da se pomeri, javljamo Vam imejlom čim saznamo i nudimo nov datum. Ako Vam ne odgovara, ili ako se obuka ne održi, vraćamo Vam ceo iznos za ono što nije održano, za najviše 14 dana.

[PLACEHOLDER] predlog: Obuka uživo se održava ako se do tri radna dana pre početka prijavi najmanje ____ polaznika. Ako se ne prijavi, javljamo Vam tada i vraćamo ceo iznos.
@@ ZZP, čl. 33 st. 2, čl. 79, 82 i 84, čl. 102. Najmanji broj polaznika odlučuje Veljko: u kodu takvo pravilo ne postoji.

## Ako ne stignete na termin
Ako obuka ima snimak termina, gledate ga kasnije. Ako prisustvo ulazi u uslov za završetak, to piše na strani obuke. Pišite nam unapred, pa ćemo pokušati da nađemo drugi termin.
@@ Uslovi za završetak: polje na obuci, src/lib/academy/completion.ts.

## Gradivo se menja kada se menja propis
Dok Vam je obuka otvorena, dobijate i ispravke. Kada se propis promeni posle Vašeg završetka, javljamo Vam šta je drugačije. Zbog ispravke ne morate ponovo da učite ono što ste završili.

Gradivo menjamo zbog promene propisa, ispravke greške ili jasnijeg objašnjenja, i to Vas ništa ne košta. Ako Vam izmena primetno oteža korišćenje, možete da raskinete ugovor bez troška, u roku od 30 dana od kada Vas obavestimo.
@@ ZZP, čl. 85. Metodologija Akademije: src/lib/academy/edition.ts.

## Kako smete da koristite gradivo
Za svoje učenje i svoj posao. Obrasce iz obuke smete da popunjavate i koristite. Gradivo ne smete da objavljujete, prodajete ni da date nekome da uči preko Vašeg naloga.
@@ Zakon o autorskom i srodnim pravima, čl. 46.

## Šta obuka nije
Obuka Vas uči kako se posao radi. Nije savet za konkretan slučaj, a potvrda i sertifikat nisu javna isprava ni licenca koju izdaje država.

## Ako nešto nije kako treba
Odgovaramo za to da obuka odgovara onome što je na njenoj strani pisalo. Kako se podnosi i u kom roku se rešava, piše na strani [Reklamacije](/pravno/reklamacije). Tamo piše i kako se spor rešava bez suda.
@@ ZZP, čl. 12 st. 1 t. 5, 6 i 9, čl. 63, 74, 80 i 102.

## Trajanje
Ugovor traje dok Vam je gradivo otvoreno, kako piše na strani obuke. Ne produžava se sam i nema naplate posle toga.
@@ ZZP, čl. 12 st. 1 t. 8 i st. 2 t. 1.
`;

export const TRAINING_TERMS_COMPANY = `
# Uslovi obuka za firme
> Firma kupuje mesta, a ljude na njih raspoređuje sama.

## Ko sa kim ugovara
Prodavac je {{firma}}, {{adresa}}, matični broj {{mb}}, PIB {{pib}}. Kupac je pravno lice ili preduzetnik koji obuku kupuje za svoj posao. Ugovor nastaje kada firma naruči i mi pošaljemo predračun.
@@ Zakon o obligacionim odnosima, ponuda i prihvatanje. Odredbe ZZP se ne primenjuju, jer kupac nije potrošač.

## Mesta
Jedno mesto je za jednu osobu. Kada uplata legne, onaj ko je naručio poziva ljude imejlom, a svako mesto preuzima preko svog naloga.

Pozvano mesto možete da oslobodite i date drugome sve dok osoba ne počne obuku. Kada počne, mesto je njeno.
@@ Kod: src/lib/academy/seats.ts.

## Plaćanje
Plaća se po predračunu, u roku koji na njemu piše. Cena je bez PDV-a, a PDV je na predračunu iskazan posebno. Posle uplate izdajemo račun preko Sistema elektronskih faktura.
@@ Zakon o elektronskom fakturisanju (SG RS 44/2021 i kasnije izmene): obaveza izdavanja preko SEF.

## Zamena i otkazivanje
Firma može da otkaže bez troška do {{firma_otkaz_dana}} radnih dana pre početka obuke, i tada vraćamo ceo iznos. Posle toga umesto prijavljene osobe može da pošalje drugu, a cena se ne vraća.

Snimljena obuka može da se otkaže dok niko nije preuzeo mesto.
@@ Rok je podešavanje u administraciji (Odustanak od kupovine). PREDLOG koji Veljko potvrđuje: poslednja rečenica.

## Ako mi otkažemo ili pomerimo termin
Javljamo čim saznamo i nudimo nov datum. Ako firmi ne odgovara, vraćamo iznos za ono što nije održano.

## Šta firma vidi
Za svaku osobu firma vidi da li je završila obuku i njen ukupan rezultat, i to kada završi. Odgovore, broj pokušaja, tok učenja i snimak ispita ne vidi. To zna i zaposleni, jer mu piše pre nego što preuzme mesto.

Firma je dužna da zaposlenom kaže da ga prijavljuje i zašto.
@@ Kod: src/lib/academy/seat-results.ts. ZZPL (SG RS 87/2018), čl. 5 (minimizacija), čl. 23 i 24.

## Dokument o završetku
Potvrda i sertifikat glase na osobu, a ne na firmu. Zaposleni ih zadržava i kada promeni posao.

## Kako sme da se koristi gradivo
Gradivo je za osobe kojima je mesto dodeljeno. Firma ne sme da ga umnožava za ostale zaposlene ni da od njega pravi svoju obuku bez naše pisane dozvole.
@@ Zakon o autorskom i srodnim pravima.

## Prigovor i spor
Prigovor pošaljite na [{{imejl}}](mailto:{{imejl}}). Odgovaramo pisano, za najviše 8 dana. Ako se ne dogovorimo, nadležan je sud u Beogradu, po pravu Republike Srbije.
@@ PREDLOG koji Veljko potvrđuje: rok od 8 dana i nadležnost suda.
`;

export const EXAM_RULES = `
# Pravila ispita
> Kako se polaže, šta nije dozvoljeno i ko odlučuje kada nešto nije jasno.

## Pre nego što počnete
Na strani ispita piše koliko ima pitanja, koliko traje, koliko je potrebno da položite i koliko pokušaja imate. Kada kliknete na početak, vreme teče i ne zaustavlja se ako zatvorite stranu.

Ako zbog invaliditeta ili drugog razloga ne možete da polažete na ovaj način, pišite nam na [{{imejl}}](mailto:{{imejl}}) pre početka. Dogovaramo drugi način, bez dodatnog troška.
@@ Kod: src/lib/academy/exam/attempt.ts, vreme računa server.

## Pokušaji
Broj pokušaja piše na strani ispita. Računa se najbolji rezultat. Ako ste ih iskoristili, pišite nam: predavač može da odobri još jedan kada za to postoji razlog.
@@ Broj pokušaja: polje na testu.

## Šta je dozvoljeno
Ako na strani ispita piše da smete da koristite zakon, beleške ili kalkulator, smete. Ako ne piše, ne smete.

## Šta nije dozvoljeno
- da neko drugi polaže umesto Vas ili Vam pomaže
- da koristite program koji odgovara umesto Vas
- da kopirate pitanja ili ih delite sa drugima
- kod ispita sa nadzorom, da izađete iz punog ekrana, uključite drugi ekran ili napustite kadar

## Kada nešto izgleda sumnjivo
Program nikoga ne obara. Beleži šta se dogodilo, a predavač to pogleda i odlučuje. Dok gleda, ispit stoji kao „Na pregledu”, a o ishodu Vas obaveštavamo pisano.

Pre nego što poništi pokušaj, predavač Vam piše šta je video i daje Vam priliku da objasnite. Poništen pokušaj se računa kao iskorišćen.
@@ ZZPL (SG RS 87/2018), čl. 38: odluku ne donosi program. PREDLOG koji Veljko potvrđuje: polaznik se sasluša pre poništavanja, i poništen pokušaj se računa.

## Pitanje koje nije bilo dobro
Ako mislite da je pitanje pogrešno ili dvosmisleno, pišite nam koje je. Ako ste u pravu, ispravljamo rezultat svima kojima je to pitanje promenilo ocenu.
@@ PREDLOG koji Veljko potvrđuje: ispravljanje rezultata svima.

## Prigovor na rezultat
Prigovor pošaljite na [{{imejl}}](mailto:{{imejl}}) u roku od 8 dana od kada ste dobili rezultat. Napišite koji ispit i šta osporavate.

[PLACEHOLDER] predlog: Prigovor rešava osoba koja nije donela prvu odluku, a to je ______. Ako je prvu odluku doneo jedini predavač, rešava ga Veljko Stanojević. Odgovor dobijate pisano, sa razlogom, za najviše 8 dana.
@@ Brief runde 13: ko odlučuje o prigovoru mora da piše. Ime upisuje Veljko.

## Posle ispita
Položen ispit ulazi u uslov za završetak obuke. Ako obuka daje sertifikat, on se izdaje kada su ispunjeni svi uslovi sa strane obuke.
`;

export const WATCHED_EXAM = `
# Obaveštenje i pristanak za nadzirani ispit
> Šta se snima, zašto, ko to gleda i kada se briše. Bez Vašeg pristanka ne snima se ništa.

## Šta se snima
Od početka do kraja ispita snimaju se:
- slika i zvuk sa Vaše kamere i mikrofona
- ceo Vaš ekran
- jedna fotografija lica, koju sami napravite pre početka
- događaji: izlazak iz punog ekrana, prelazak u drugi prozor, pokušaj kopiranja, drugi ekran, kadar bez lica ili sa više lica i duži pogled van ekrana

Sliku lica obrađuje program u Vašem pregledaču i nama šalje samo zapis o događaju. Program ne prepoznaje ko ste i ne poredi lice sa dokumentom, pa biometrijskih podataka nema.
@@ ZZPL (SG RS 87/2018), čl. 23. Kod: src/components/academy/proctor-gate.tsx, proctor-watch.tsx, src/lib/academy/proctor/rules.ts. Bez jedinstvene identifikacije nema obrade iz čl. 17.

## Zašto
Da bi sertifikat vredeo onome kome ga pokažete, mora da bude jasno da ste ispit radili sami. To je jedina svrha. Snimak se ne koristi za obuku programa, za oglase ni za bilo šta drugo.
@@ ZZPL, čl. 5 st. 1 t. 2 (ograničenje svrhe).

## Osnov je Vaš pristanak
Pristanak dajete pre početka, posebnim klikom. Možete da ga povučete u svakom trenutku: prekinite ispit i pišite nam na [{{imejl}}](mailto:{{imejl}}). Snimak tada brišemo, a taj pokušaj se ne računa.

Povlačenje ne menja ono što je urađeno dok je pristanak važio.
@@ ZZPL, čl. 12 st. 1 t. 1, čl. 15.

## Ispit bez snimanja
Isti ispit možete da polažete i bez snimanja, pred našim predavačem, u terminu koji dogovorimo. Pitanja, vreme i cena su isti, a na sertifikatu se ne vidi kako ste polagali. Pišite nam na [{{imejl}}](mailto:{{imejl}}) pre početka.
@@ ZZPL, čl. 15 st. 4: pristanak je slobodan samo ako postoji pravi izbor. Kod: polje „Polaže bez snimanja” na upisu.

## Ko gleda snimak
Predavač te obuke i administrator sajta. Niko drugi, ni Vaša firma ako Vam je ona platila mesto. Svako otvaranje snimka se beleži.
@@ Kod: src/lib/academy/proctor/access.ts.

## Koliko dugo se čuva
Snimak se briše čim predavač zaključi da zloupotrebe nije bilo. Ako postoji sumnja, čuva se do odluke. Nikada se ne čuva duže od {{snimak_dana}} dana. Rezultat i odluka ostaju, bez snimka.
@@ ZZPL, čl. 5 st. 1 t. 5. Kod: src/lib/academy/proctor/retention.ts, najviše 45 dana.

## Gde se čuva
Na našem serveru, šifrovano. Ne šalje se nijednoj drugoj kompaniji ni u drugu državu.
@@ ZZPL, čl. 23 st. 1 t. 5 i 6, čl. 50. Važi ako je server u Srbiji: PROVERITI kada Veljko upiše gde je server.

## Ko još može da se nađe na snimku
Ostanite sami u prostoriji i sklonite ono što ne želite da se vidi ili čuje. Zatvorite poštu, poruke i tuđa dokumenta, jer se snima ceo ekran.

## Odluka i Vaša prava
O ispitu odlučuje čovek, a ne program. Možete da tražite da vidite svoj snimak dok postoji, da ga obrišemo i da prigovorite na odluku. Kako, piše u [Pravilima ispita](/pravno/pravila-ispita) i u [Politici privatnosti](/pravno/obrada-podataka-o-licnosti). Imate i pravo na pritužbu Povereniku.
@@ ZZPL, čl. 23 st. 2, čl. 26, 30, 38 i 82.

## Mlađi od 15 godina
Za ispit sa nadzorom potreban je pristanak roditelja, pa takvog polaznika ne primamo preko sajta. Pišite nam.
@@ ZZPL, čl. 16.
`;

export const CERTIFICATES = `
# Pravila sertifikata i javne provere
> Šta dobijate kada završite obuku, šta o tome vide drugi i kada dokument prestaje da važi.

## Potvrda i sertifikat
Potvrda kaže da ste obuku završili. Sertifikat kaže i da ste položili ispit. Koji od njih daje obuka, piše na njenoj strani.

Nijedan nije javna isprava. Izdajemo ih mi, u svoje ime, i to na njima piše.
@@ Vrste u kodu: zbirka certificates. PROVERITI: da li naziv „Sertifikat” za neformalnu obuku traži napomenu po propisima o obrazovanju odraslih.

## Kada se izdaje
Kada su ispunjeni svi uslovi sa strane obuke. Dokument potpisujemo kvalifikovanim elektronskim potpisom, za najviše {{potpis_dana}} radna dana. Dok čeka potpis, to piše u Vašem nalogu.
@@ Kod: red „Za potpis”, podešavanje signingDays.

## Ime na dokumentu
Glasi na ime iz Vašeg naloga. Proverite ga pre nego što završite. Ako je ime pogrešno ili ste ga promenili, pišite nam: izdajemo nov dokument, a stari označavamo kao zamenjen. To ne naplaćujemo.

## Šta vide drugi
Svaki dokument ima broj i kod. Ko ih ima, na strani [Provera dokumenta](https://akademija.konfirs.com/provera) vidi:
- ime i prezime nosioca
- naziv obuke i šta ste njome savladali
- vrstu, datum izdavanja i dan sa kojim je usklađeno gradivo
- da li dokument važi
- ko ga je potpisao i kada

Ocenu, imejl, firmu i ostale podatke ne vidi. Stranu ne prikazuju pretraživači, a po imenu ne može da se traži.
@@ ZZPL (SG RS 87/2018), čl. 12 st. 1 t. 6: interes onoga ko proverava. Kod: provera/[number]/page.tsx.

## Provera fajla
Na istoj strani može da se otpremi PDF. Računamo njegov otisak i kažemo da li je to tačno onaj fajl koji smo izdali. Fajl ne čuvamo.

## Dokument prestaje da važi
Povlačimo ga samo ako je izdat greškom ili ako se utvrdi da ispit nije polagao nosilac. Pre toga Vam pišemo razlog i dajemo Vam 8 dana da odgovorite. Povučen dokument ostaje u proveri, sa datumom i oznakom da ne važi, bez razloga.

Promena propisa ne povlači dokument. Na njemu piše sa kojim je danom gradivo usklađeno.
@@ PREDLOG koji Veljko potvrđuje: rok od 8 dana.

## Ako ne želite da budete u proveri
Pišite nam. Tada povlačimo dokument i brišemo Vaše ime, a ko upiše broj videće samo da dokument ne važi. Nov možete da tražite kasnije, dok imamo zapis da ste obuku završili.
@@ ZZPL, čl. 37 (prigovor), čl. 30.

## Digitalna značka
Uz sertifikat dobijate i značku koju drugi programi umeju da provere sami. U njoj je Vaše ime, a imejl je zapisan kao otisak, pa ne može da se pročita.
@@ Kod: src/lib/academy/badges/credential.ts.
`;

export const KNOWLEDGE_TERMS = `
# Uslovi pretplate na Bazu znanja
> Šta pretplata otvara, koliko traje i kako prestaje. Ne produžava se sama.

## Ko sa kim ugovara
Pretplatu prodaje {{firma}}, {{adresa}}, matični broj {{mb}}, PIB {{pib}}, imejl {{imejl}}. Može da je kupi firma, preduzetnik ili fizičko lice.
@@ ZZP (SG RS 35/2026), čl. 12 st. 1 t. 2.

## Šta otvara
Sve tekstove Baze znanja i izradu dokumenata bez ograničenja, dok pretplata traje. Tekstove redovno pregledamo, i uz svaki piše kada je pregledan. Koliko osoba može da je koristi, piše uz paket.
@@ Kod: polje „Šta otvara” na paketu.

## Šta nije deo pretplate
Tekstovi objašnjavaju propis i nisu savet za konkretan slučaj. Vaša pitanja i vođenje knjiga nisu deo pretplate.

## Cena i početak
Cena i period stoje uz paket. Fizičko lice vidi konačnu cenu, sa PDV-om. Pretplatu uključujemo kada uplata legne, radnim danom isti dan. Period teče od tada.

Fizičko lice koje nije tražilo da počnemo odmah dobija pristup kada istekne rok od {{odustanak_dana}} dana za odustanak.
@@ ZZP, čl. 12 st. 1 t. 3 i 4, čl. 27 st. 1 t. 2, čl. 32 st. 3 i 8.

## Trajanje i kraj
Pretplata traje do kraja plaćenog perioda i tu prestaje. Nema otkaznog roka i ne produžava se sama. Pre kraja Vam javljamo imejlom, a novu plaćate samo ako želite.
@@ ZZP, čl. 12 st. 1 t. 8 i st. 2 t. 1. Odluka iz runde 2, tačka 2.5.

## Odustanak fizičkog lica
U roku od {{odustanak_dana}} dana od kupovine možete da odustanete bez razloga. Ako ste tražili da počnemo odmah, plaćate srazmerni deo za dane do odustanka. Kako, piše na strani [Pravo na odustanak](/pravno/pravo-na-odustanak).
@@ ZZP, čl. 29, čl. 36 st. 6 i 7.

## Ako pretplata ne radi kako treba
Ako Bazu znanja ne možete da koristite zbog nas, produžavamo pretplatu za to vreme. Fizičko lice može da podnese i [reklamaciju](/pravno/reklamacije). Ako nedostatak ne otklonimo, može da traži nižu cenu ili da raskine ugovor i dobije nazad deo za neiskorišćeno vreme.
@@ ZZP, čl. 74, 80 i 82.

## Ako mi nešto promenimo
Uslovi po kojima ste kupili važe do kraja plaćenog perioda. Nova cena i novi uslovi važe tek za sledeću kupovinu.

Tekstove menjamo kada se promeni propis, kada ispravljamo grešku i kada nešto objašnjavamo jasnije. Ako bi izmena primetno smanjila ono što ste platili, javljamo Vam unapred i možete da raskinete ugovor bez troška, u roku od 30 dana.
@@ ZZP, čl. 85. PREDLOG koji Veljko potvrđuje: prva dva pravila važe i za firme.

## Kako smete da koristite tekstove
Smete da ih čitate, odštampate za sebe i citirate uz ime izvora i vezu. Pristup je za osobe iz paketa i ne deli se. Dokumente koje napravite koristite u svom poslovanju bez ograničenja, i kada pretplata prestane.
@@ Zakon o autorskom i srodnim pravima, čl. 46 i 49.

## Podaci
Šta čuvamo piše u [Politici privatnosti](/pravno/obrada-podataka-o-licnosti). Ono što upišete u dokument ne čuvamo.
`;
