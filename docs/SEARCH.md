# Pretraga

Kako radi, šta je mereno i šta još nije dovoljno dobro.

Ovo je tehnički dokument, pa je pisan onako kako se o ovome razgovara: na
engleskom tamo gde su imena stvari engleska, a objašnjenja na srpskom.

## Šta se koristi i zašto

| Deo                 | Čime                                     | Memorija                   | Brzina               | Licenca              |
| ------------------- | ---------------------------------------- | -------------------------- | -------------------- | -------------------- |
| Polovina po rečima  | naš kod, `src/lib/search/ranker.ts`      | oko 11 MB u procesu sajta  | p95 3 ms             | naš kod              |
| Obrada srpskog      | naš stemmer, `src/lib/search/serbian.ts` | nema, radi u procesu sajta | ispod 1 ms           | naš kod              |
| Semantička polovina | bge-m3, `embeddings/`                    | 1.573 MB posle učitavanja  | 205 ms za tri teksta | MIT (model), naš kod |
| Spajanje            | reciprocal rank fusion                   | nema                       | nema                 | naš kod              |

### Zašto više nema Meilisearcha

Do runde 11 reči je tražio Meilisearch. Na pitanjima koja je pisao neko ko
sajt nikad nije video nalazio je 40 od 100, jer ne meri koliko je reč
retka: „otvaranje firme koraci” je vraćalo stranu o kolačićima. Rangiranje u
`ranker.ts` je bolje na sva tri skupa, predlozi dok se kuca i „da li ste
mislili” rade bez njega, pa je kontejner uklonjen.

### Zašto ne CLASSLA

Specifikacija traži da se prvo proveri CLASSLA, lematizator zasnovan na
Stanzi, koji ima model za srpski. Nije uzet, i evo zašto.

CLASSLA je tačniji na dvosmislenim oblicima od svega što se može napisati
pravilima. Ali je Stanza model: traži oko gigabajt memorije i desetine
milisekundi po rečenici na procesoru. Server ima četiri gigabajta, od kojih
1,6 već drži model za semantičku polovinu, a ostatak dele Postgres,
Chrome unutar pogona za dokumente i sama aplikacija. Drugi
model od gigabajta tu ne staje.

Umesto toga je napisan stemmer: nekoliko desetina sufiksa, poređanih od
najdužeg, sa pragom ispod kojeg se koren ne seče. Radi u mikrosekundama, ne
traži drugi servis, i nema pitanja licence jer je naš. Nije lematizator:
vraća koren koji često nije reč, što indeksu i ne treba, jer se upit
obrađuje istim kodom.

Jedno pravilo je namerno izostavljeno. Srpski palatalizuje na kraju korena,
pa „ruka” postaje „ruci”; vraćanje tog glasa spojilo bi ta dva oblika, ali
isto pravilo od „porez” pravi „poreg”, a pogrešan koren česte reči košta
više nego koren koji nedostaje retkoj.

## Kroz šta prolazi svaki upit

1. **Pisma i kvačice.** Ćirilica se prevodi u latinicu, pa se sve svede: č i
   ć u c, š u s, ž u z, đ u dj, dž u dz. „dj” i „đ” se tako sreću, što je i
   bio cilj.
2. **Oblici reči.** Tekst se čuva u korenima, a upit se obrađuje istim
   kodom. Oblici sa istim početkom se takođe računaju, sa manjom težinom.
3. **Greške u kucanju.** Druga reč se traži samo za reč koje na sajtu nema:
   jedna greška od četiri slova, dve od osam. Reč koja je ispravna se nikad
   ne ispravlja u drugu. Reč sa cifrom takođe: PPP-PD sa jednim pogrešnim
   slovom je drugi obrazac, a ne promašaj.
4. **„Da li ste mislili”.** Nudi se samo kad reči nema nigde na sajtu, a
   ovaj drugi način pisanja postoji.
5. **Sinonimi.** Uređuju se u adminu i važe odmah po čuvanju.
6. **Prazne reči.** „Šta”, „da li”, „koliko” i pozdravi se izbacuju iz
   polovine po rečima, a ostaju za semantičku. Godina u pitanju izbacuje
   strane koje govore o nekoj drugoj godini.
7. **Semantička polovina.** bge-m3 u pgvectoru, spojena po reciprocal rank
   fusion. Na srpskom glas reči vredi dvostruko, na engleskom jednako.

### Kako se strana boduje

Retka reč vredi više od česte (BM25 po poljima: naslov, ključne reči i
pitanja, podnaslovi, opis, tekst). Strana koja odgovara na veći deo pitanja
ide ispred one koja jednu reč ponavlja. Naslov, podnaslov ili pitanje koje
liči na ceo upit diže stranu. Početna strana je malo spuštena, jer sve
pominje, osim kad neko traži baš Konfirs ili Liro.

Strana je jedan rezultat. Veza vodi na odeljak u kom su reči, osim kad je
naslov strane već ceo odgovor.

### Kad odgovora nema

Uz svaki rezultat se zna koliki deo pitanja strana pokriva. Ispod 0,30 piše
„Nemamo tekst baš o tome.”, sa dugmetom za upitnik u kom pitanje već stoji,
i najviše tri strane pod „Možda pomaže”. Takve pretrage su u „Šta ljudi
traže” posebno označene. Prag je izabran na radnom skupu:

| prag | krije dobrih odgovora | hvata od 11 tema koje fale |
| ---- | --------------------- | -------------------------- |
| 0,30 | 19 od 1569            | 5                          |
| 0,35 | 29                    | 5                          |
| 0,45 | 132                   | 7                          |
| 0,60 | 273                   | 8                          |
| 0,75 | 581                   | 11                         |

Viši prag hvata još dve teme i krije sedam puta više dobrih odgovora.

### Gde stoji i kako se osvežava

Tekst svake strane je red u tabeli `search.pages`. Svaki proces ga drži
isečenog u memoriji, a pre svakog odgovora pita tabelu da li se nešto
promenilo i pročita samo to. Red se piše u istoj transakciji kao i sama
izmena, iz admina, iz semena i iz migracije koja piše kroz Payload. Ono što
piše pravo u bazu se poravna pri svakom puštanju u rad i pokretanju servera.
`pnpm search:drafts` dokazuje da se strana koja nije objavljena ne nalazi, i
CI ga pušta.

## Šta je u indeksu

Svaka javna strana, u odeljcima. Dug tekst se seče na naslovima, pa rezultat
otvara pasus u kom su tražene reči, a ne vrh strane. Svi odeljci jedne
strane su jedan rezultat, da dug tekst ne popuni prvi ekran sam sobom.

Strane građene od blokova — a to je najveći deo sajta — do ove runde su u
indeksu imale samo naslov. Sada se iz svakog bloka vadi tekst koji čitalac
vidi, pa „koliko košta Liro” nalazi cenovnik.

Plaćen sadržaj se nalazi i prikazuje sa sažetkom i oznakom „Potrebna
pretplata”. Kao isečak se nikad ne prikazuje tekst koji čitalac ne sme da
čita.

## Mereno

`pnpm search:eval` pita svako pitanje u šest oblika: kako je napisano, bez
kvačica, sa greškama, ćirilicom, u drugom padežu, i onako kako bi se reklo
naglas. Svaki oblik se boduje zasebno, da prosek ne bi skrivao vrstu pitanja
koja nikad ne radi.

Mereno na zasejanom sadržaju, runda 11. Pre je ono što je bilo na kraju
runde 10, na istoj bazi i istim pitanjima.

| hit@3, svih šest oblika       | pre    | sada   |
| ----------------------------- | ------ | ------ |
| radni skup, 247 pitanja, reči | 81,8 % | 95,5 % |
| radni skup, smisao            | 79,2 % | 78,7 % |
| radni skup, oba               | 91,4 % | 95,7 % |
| pitanja sa strane, 29, reči   | 39,7 % | 87,9 % |
| pitanja sa strane, smisao     | 65,5 % | 65,5 % |
| pitanja sa strane, oba        | 70,1 % | 85,1 % |
| engleski, 18 pitanja, reči    | 48,9 % | 66,7 % |
| engleski, smisao              | 67,8 % | 67,8 % |
| engleski, oba                 | 75,6 % | 82,2 % |

Upit po rečima: mediana 1 ms, p95 3 ms. Sa 5.000 dokumenata P95 ispod 30 ms,
i to je test (`ranker.test.ts`).

Cilj je hit@3 od 90 % na radnom skupu i 85 % na kontrolnom, za obe polovine
zajedno. Pitanja sa strane (`fixtures/search-eval-strangers.json`) je pisao
neko ko sajt nije video, ali smo ih gledali, pa više nisu kontrolna.
Kontrolni skup je `fixtures/search-eval-holdout.json` i prazan je dok ne
stigne druga grupa pitanja, koja se pušta jednom. Do tada polje za pretragu
u zaglavlju i Ctrl+K ostaju isključeni.

Pitanje čiji je jedini odgovor strana koja nije objavljena ne ulazi u ocenu,
i izveštaj kaže koliko ih je takvih.

### Odakle dolazi porast

Od runde devet svaka strana nosi ključne reči i pitanja na koja odgovara, u
kartici „Pretraga i veze”. Upisuju se samo u prazna polja, pa ono što je
urednik napisao ostaje. Pitanje koje je skoro isto kao neko iz skupa za
merenje se ne upisuje: strana ne sme da nosi odgovore sa ispita.

Drugi deo porasta je Rečnik. Do runde 11 u indeks je ulazio samo naziv
pojma, a definicija i ostali nazivi nisu, iako je admin to obećavao. Od
sada ulazi svaki tekst koji čitalac vidi na strani: i kratak odgovor i
pitanja na kraju članka, i posebnosti, greške i PDV kod delatnosti.

Prag u CI-ju je 88 % za polovinu po rečima. Čuva od nazadovanja; hibridna
pretraga traži model od dva gigabajta i meri se na serveru.

## Model

bge-m3 je zakucan na reviziju `5617a9f61b028005a4858fdac845db406aefb181` i
ugrađen u sliku pri gradnji. Server ga ne preuzima pri pokretanju: radnik
koji na prvi zahtev posetioca krene da skida dva gigabajta je radnik koji
otkaže u najgorem mogućem trenutku.
