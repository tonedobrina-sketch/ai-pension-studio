# Popravki računskega jedra AI Pension Studio 1.0.1

Uporabnik je odobril odpravo 12 ugotovitev iz revizije CTO. Različica **1.0.1** vsebuje popravke jedra ter stalne regresijske teste. Strokovna specifikacija **1.0**, podatkovna pogodba **1.0** in potrjeni katalog **si-zpiz2o-1.0.0** so podlaga za izračun. Za integracijo in objavo je potrebna uporabnikova potrditev. [Strokovna specifikacija](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md) · [Dokumentacija paketa](packages/pension-engine/README.md)

## Popravki in regresije

| Ugotovitev | Popravek | Trajni primeri |
| --- | --- | --- |
| P1-01 | Iskanje primerja najzgodnejšo možno mejo vseh poti in let z dokazljivim datumom. Potrjeni datum 40 PD omeji najzgodnejši možni datum 40 PDBD. Nedokazani prvi datum se zadrži. | CTO-01, M02, dodaten primer P1-01 |
| P1-02 | Varstvo po starih pravilih zadrži nepotrjeni osebni datum. Predčasni kandidat se primerja z zgodnejšo dokazano starostno pravico in s pogoji na dan kandidata. | CTO-03, L3, L4 |
| P1-03 | Razmejitev B1/B2 zahteva dovolj natančen mejnik ali dokaz, da je 40 PDBD doseženih v enem samem režimu. | L2, M09 |
| P1-04 | Potrjeni presek zajema že ovrednotene bloke. Dokazana časovnica ohrani tekoči ostanek in omogoča neodvisno odmero za dan pred presekom. Nezadostna zgodovina zadrži odvisni izračun. | L1 z D12 in T12 |
| P1-05 | Koledarski prag in odmera uporabljata isti seštevek dobe. Potrjeno neprekinjeno obdobje ohrani dejanski začetni datum tudi ob vmesnem preseku. Neprekinjeni bonusni blok ohrani sidro čez časovni prehod. | M01, M03, M07, dodaten primer P1-05 |
| P1-06 | Ponovna vključitev po polni pokojnini zadrži običajno uveljavitev, izplačilo in odmero. Veja po 161/4 ohrani izključitev dodatkov. | L5, T15 |
| P1-07 | Validacija zavrne protislovni kronološki vrstni red pragov. Odsek za pregled ostane zunaj priznane dobe. | CTO-02, TV1, TV3 |
| P2-01 | Sled za 37/13 uporabi samo normalizirano dobo. Javni vhod v odmero ne določa sklicev med zapisi. | TV4, TV5 |
| P2-02 | Katalog mora časovno pokriti ustrezne letne lestvice in uporabljena temeljna pravila. Izid vsebuje identiteto vsebine. Dodatna vezava na pričakovano vsebino omogoča zavrnitev odstopanja v drugem okolju. | TV2, TV6 |
| P2-03 | Potrjene bonusne točke se morajo ujemati s sestavo podprtih dopolnjenih blokov. | M08, dodatni primer P2-03, kontrolni O09, O10, O12, O18 |
| P2-04 | Kumulativne vsote in enkratno iskanje posameznega praga odpravijo ponavljajoče se prehode čez odseke. | TV7 |
| P2-05 | Vloga iz novega režima z učinkom v starem zahteva razjasnitev. Uporaba potrjene izjeme zahteva dokazljivo povezavo s konkretnim dokupom. | L6, P07, P08, R16, dodaten primer P2-05 |

[Regresije CTO](packages/pension-engine/test/audit-cto.test.js) · [Matematične regresije](packages/pension-engine/test/audit-math.test.js) · [Pravne in tehnične regresije](packages/pension-engine/test/audit-contract.test.js)

## D12

Prvotni datum iz matrike, **10. 2. 2035**, je ohranjen kot scenarij poznejše uveljavitve. Po potrjeni specifikaciji 1.0 je prvi datum izpolnitve pogojev **10. 11. 2034**. To je tudi prvi datum v revizijskem primeru. Takrat je zavarovanec star 61 let in 9 mesecev, ima 41 let in 9 mesecev PDBD ter odmero **73,75 %**. Ob poznejši uveljavitvi **10. 2. 2035** ima 42 let PD in odmero **76,00 %** (70,00 % in 6,00 odstotnih točk ugodnejšega vrednotenja). Regresija preverja oba datuma. Druga različica poznejšega scenarija preverja še, da presek **1. 1. 2035** z 18 že ovrednotenimi meseci in 4,50 točke ohrani neprekinjeni četrti blok. Pred popravkom je dodatek preseka znižal odmero na **75,30 %**. [Odločitev v specifikaciji](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md#5-potrjeni-popravki-testov-in-merila-prikaza) · [Matrika izvornih primerov](PREGLED_SPECIFIKACIJ_ZPIZ-2O.md#pregled-vsakega-primera)

## Preverjanja

- `npm test --prefix packages/pension-engine` je izvedel **126 testov**. Uspelo jih je **126**, med njimi **83 strokovnih referenčnih** in **31 novih trajnih revizijskih** testov.
- Ločeni izvirni preizkusi CTO in matematične revizije so uspešni v **13 od 13 primerov**. Ti primeri so vključeni tudi v trajno zbirko.
- `python packages/pension-engine/test/browser_smoke.py` je potrdil enak izid in sled v Node.js in v Chromiu po izklopu povezave.
- `python test_demo.py` je na krajevnem strežniku potrdil osnovno pot skozi obstoječo demonstracijo.
- V orientacijski ponovitvi TV7 je 200 razdrobljenih odsekov prej trajalo približno **4,09 sekunde**, po popravku **2,85 ms**. Vsebinski izid je v obeh primerih enak. Meritev je odvisna od okolja. Trajni test omejuje število datumskih pretvorb, zato uspeh ni vezan na hitrost izvajalca.

## Neodvisna ponovna revizija

Trije ločeni agenti so ponovili pravno, matematično in tehnično revizijo. Prvotni revizijski primeri so uspeli po prvem naboru popravkov. Dodatni neodvisni preizkusi so odkrili robne oblike istih napak, ki so zdaj zajete v trajni zbirki.

| Pregled | Ugotovitev in ponovno preverjanje |
| --- | --- |
| Pravna skladnost | Potrjeni izidi na meji 2025/2026, pri obeh uveljavitvah D12 in prenosu pri T12. Naknadno sta preverjena upoštevanje popolne časovnice pred poznejšim izpisom in dokazljiva povezava posameznega dokupa z izjemo po 159/1 oziroma 160/3. |
| Matematična pravilnost | Uspešnih 1.269 dodatnih kontrol. Potrjeni so koledarsko sidro čez vmesni presek, spodnja meja 40 PDBD pri dokazanem datumu 40 PD in vseh 49 dosegljivih kombinacij bonusnih blokov, uporabljenih v preverjanju. |
| Tehnična kakovost in zasebnost | Potrjeni so izločitev sporne dobe, minimalni podatki in veljavni sklici v sledi ter odzivnost pri razdrobljeni evidenci. Jedro je zavrnilo vseh 48 sintetičnih katalogov s prepoznim začetkom ali prezgodnjim koncem uporabe 24 pravil iz izračunske sledi. Ločeni Node.js in Chromium sta potrdila vezavo na pričakovano vsebino kataloga brez omrežja. |

## V strokovno potrditev

- Kateri dan se šteje za pravno dopolnitev zahtevane starosti pri osebi, rojeni 29. februarja, kadar izbira dneva spremeni prvi možni datum upokojitve?
- Kako vrednotiti oziroma prenesti nedopolnjeni zgodovinski blok pri konkretni kompleksni prekinitvi, kjer način obravnave še ni potrjen?

Oba primera jedro označi za strokovni pregled. [Odprti točki specifikacije](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md#vprašanja-za-potrditev)
