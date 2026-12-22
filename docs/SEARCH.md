# Pretraga

Kako radi, šta je mereno i šta još nije dovoljno dobro.

Ovo je tehnički dokument, pa je pisan onako kako se o ovome razgovara: na
engleskom tamo gde su imena stvari engleska, a objašnjenja na srpskom.

## Šta se koristi i zašto

| Deo                 | Čime                                     | Memorija                    | Brzina               | Licenca              |
| ------------------- | ---------------------------------------- | --------------------------- | -------------------- | -------------------- |
| Leksička polovina   | Meilisearch v1.60.2                      | oko 120 MB na ovom sadržaju | p95 11 ms            | MIT                  |
| Obrada srpskog      | naš stemmer, `src/lib/search/serbian.ts` | nema, radi u procesu sajta  | ispod 1 ms           | naš kod              |
| Semantička polovina | bge-m3, `embeddings/`                    | 1.573 MB posle učitavanja   | 205 ms za tri teksta | MIT (model), naš kod |
| Spajanje            | reciprocal rank fusion                   | nema                        | nema                 | naš kod              |

### Zašto ne CLASSLA

Specifikacija traži da se prvo proveri CLASSLA, lematizator zasnovan na
Stanzi, koji ima model za srpski. Nije uzet, i evo zašto.

CLASSLA je tačniji na dvosmislenim oblicima od svega što se može napisati
pravilima. Ali je Stanza model: traži oko gigabajt memorije i desetine
milisekundi po rečenici na procesoru. Server ima četiri gigabajta, od kojih
1,6 već drži model za semantičku polovinu, a ostatak dele Postgres,
Meilisearch, Chrome unutar pogona za dokumente i sama aplikacija. Drugi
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
2. **Oblici reči.** Uz svaki tekst stoji i polje sa korenima, a upit se
   obrađuje istim kodom.
3. **Greške u kucanju.** Meilisearch oprašta jednu grešku od pet slova
   naviše i dve od devet. Na polju sa šiframa opraštanje je isključeno:
   PPP-PD sa jednim pogrešnim slovom je drugi obrazac, a ne promašaj.
4. **„Da li ste mislili”.** Kad upit nađe malo ili ništa, svaka duža reč se
   zasebno pita indeksu, i najbliži naslov daje ispravku. Nema rečnika koji
   bi se održavao: predložiti se može samo ono što u indeksu zaista postoji.
5. **Sinonimi.** Uređuju se u adminu i važe odmah po čuvanju.
6. **Pitanja u govornom obliku.** „Šta”, „da li”, „koliko” i slično se
   izbacuju iz leksičkog upita, a ostaju za semantičku polovinu. Godina u
   pitanju postaje filter.
7. **Semantička polovina.** bge-m3 u pgvectoru, spojena sa leksičkom po
   reciprocal rank fusion.

Leksička polovina se ne šalje kao jedan upit nego kao dva: reči kako su
otkucane i njihovi koreni, pa se dva poretka spoje. Jedan upit sa oba skupa
reči je probano i lošije je: dva skupa se takmiče unutar istog `words`
skora, pa strana koja pogodi pola reči i nijedan koren stoji kao strana koja
pogodi po pola oba.

## Šta je u indeksu

Svaka javna strana, u odeljcima. Dug tekst se seče na naslovima, pa rezultat
otvara pasus u kom su tražene reči, a ne vrh strane. Svi odeljci jedne
strane dele isti ključ, i indeksu je rečeno da pokazuje jedan rezultat po
strani, da dug tekst ne popuni prvi ekran sam sobom.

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

Mereno na zasejanom sadržaju, runda 10:

| 247 pitanja puta šest oblika | hit@1  | hit@3  | MRR   | bez ičega |
| ---------------------------- | ------ | ------ | ----- | --------- |
| samo reči                    | 65,5 % | 81,4 % | 0,745 | 0,0 %     |
| samo smisao                  | 59,2 % | 79,3 % | 0,701 | 5,1 %     |
| oba zajedno                  | 76,7 % | 91,5 % | 0,845 | 0,0 %     |

Leksički upit: mediana 52 ms, p95 57 ms.

Cilj za hibridnu pretragu je hit@3 od 90 % na radnom skupu i 85 % na
kontrolnom. Kontrolni skup je `fixtures/search-eval-holdout.json`, piše ga
Veljko svojim rečima i po njemu se ništa ne podešava. Dok nije popunjen,
polje za pretragu u zaglavlju i Ctrl+K ostaju isključeni.

Pitanje čiji je jedini odgovor strana koja nije objavljena ne ulazi u ocenu,
i izveštaj kaže koliko ih je takvih.

### Odakle dolazi porast

Od runde devet svaka strana nosi ključne reči i pitanja na koja odgovara, u
kartici „Pretraga i veze”. Upisuju se samo u prazna polja, pa ono što je
urednik napisao ostaje. Pitanje koje je skoro isto kao neko iz skupa za
merenje se ne upisuje: strana ne sme da nosi odgovore sa ispita.

Prag u CI-ju je 75 % za leksičku polovinu. Čuva od nazadovanja; hibridna
pretraga traži model od dva gigabajta i meri se na serveru.

## Model

bge-m3 je zakucan na reviziju `5617a9f61b028005a4858fdac845db406aefb181` i
ugrađen u sliku pri gradnji. Server ga ne preuzima pri pokretanju: radnik
koji na prvi zahtev posetioca krene da skida dva gigabajta je radnik koji
otkaže u najgorem mogućem trenutku.
