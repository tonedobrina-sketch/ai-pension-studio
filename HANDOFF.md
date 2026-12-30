# AI Pension Studio – predaja projekta

**Trenutno stanje.** Uporabnik je potrdil specifikacijo 1.0, načrt, samostojni paket JavaScript in odpravo 12 ugotovitev revizije CTO. Popravki so v jedru **1.0.1**. Podatkovna pogodba je **1.0**, potrjeni katalog **si-zpiz2o-1.0.0**. Pred integracijo ali objavo je potrebna nova uporabnikova potrditev. [Poročilo o popravkih](POROCILO_POPRAVKOV_RACUNSKEGA_JEDRA.md) · [Prvotna implementacija](POROCILO_IMPLEMENTACIJE_RACUNSKEGA_MODULA.md)

## Kje začeti

1. Preveri `git status -sb`, `git log -1 --oneline` in `git diff`. Ob predaji je lokalni `HEAD` na `42ea68a`. Računski paket in novejša dokumentacija so v delovni mapi. [Repozitorij](https://github.com/tonedobrina-sketch/ai-pension-studio)
2. Za račun upoštevaj potrjeno specifikacijo 1.0 in testno matriko. Starejši opis standardnega primera dokumentira izhodišče. [Specifikacija 1.0](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md) · [Matrika testov](PREGLED_SPECIFIKACIJ_ZPIZ-2O.md) · [Starejši opis](SPEC_STAROSTNA_UPOKOJITEV.md)
3. Za uvoz, vhodne podatke in različice uporabi dokumentacijo paketa. Meje odjemalcev in ločitev osebnega izračuna od AI določa arhitektura. [Paket](packages/pension-engine/README.md) · [Arhitektura](ARCHITECTURE.md) · [Navodila za agente](AGENTS.md) · [Varstvo podatkov](SECURITY.md)

## Kaj deluje

- Jedro lokalno izračuna najzgodnejši datum pogojev po starostnih poteh A in B ter podprto predčasno pot. Ločeno presodi uveljavitev in izplačevanje, odmerni odstotek, ugodnejše vrednotenje, malus in podprto izplačilo 40 % oziroma 20 %.
- Različico kataloga določi odjemalec. Polje `versions.catalogContent` omogoča preveriti tudi identiteto njegove vsebine med okolji. Polje `trace` vsebuje zakonski vir, uporabljeno časovno različico, relevantni dan in ključne računske korake. Javni brezplačni in profesionalni odjemalec uporabljata isto pogodbo. Osebni vnosi, rezultati in iz njih izpeljane oznake ostanejo lokalni.
- Pri D12 je prvi datum **10. 11. 2034**, njegova odmera pa **73,75 %**. Ob poznejši uveljavitvi **10. 2. 2035** je odmera **76,00 %**, tudi če je posebej podan potrjeni presek že ovrednotenih blokov na 1. 1. 2035. [Potrjeni izidi D12](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md#5-potrjeni-popravki-testov-in-merila-prikaza)
- Statična demonstracija prikazuje izmišljene primere, pripravljene razlage in vprašanja za ZPIZ. Od nje je računski paket ločen. [Prototip](web/index.html)

## Kako preveriti

Paket zaženi z ukazom `npm test --prefix packages/pension-engine` iz korena repozitorija. Uspelo je **126/126** testov, med njimi vseh **83** strokovnih primerov. Zbirka vključuje trajne teste za 12 ugotovitev revizije CTO. Za ponovitev preizkusa v Chromiu brez povezave zaženi `python packages/pension-engine/test/browser_smoke.py`. Node.js in Chromium za isti sintetični primer preverita enak izid in pravno sled. [Rezultati in pokritost](POROCILO_POPRAVKOV_RACUNSKEGA_JEDRA.md#preverjanja)

Za prikaz demonstracije iz korena zaženi `python -m http.server 3000 --bind 127.0.0.1 --directory web`. V ločenem terminalu uporabi `python test_demo.py`. Test uporablja Python 3, Playwright in `chromium` na poti PATH. Ob predaji je izpisal `OK`. [Test prototipa](test_demo.py)

## Odprta strokovna podprimera in nadaljnji obseg

- Kompleksna zgodovina s prekinitvami in nepotrjenim nedopolnjenim blokom vrne strokovni status za odvisno odmero. Nesporna doba se ohrani.
- Rojstvo 29. februarja ostane pravno odprto, kadar izbira dneva dopolnitve starosti spremeni prvi datum upokojitve. Jedro vrne tehnični kandidat in ga označi za strokovno preveritev.
- Povezava jedra z dejanskima odjemalcema je integracijski korak. Izračun po predhodnih predpisih, izračun znižanja starosti ter ponovna vključitev po polni pokojnini imajo ločen obseg. Za pokojninsko osnovo, višino pokojnine in finančno optimizacijo bodo pripravljene samostojne strokovne specifikacije. [Odprti podprimeri v specifikaciji](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md#vprašanja-za-potrditev)
