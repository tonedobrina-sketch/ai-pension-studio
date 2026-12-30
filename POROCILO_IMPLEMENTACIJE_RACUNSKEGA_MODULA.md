# Poročilo o implementaciji prvega računskega modula

Implementirano je samostojno jedro **1.0.0** s pogodbo **1.0** in katalogom **si-zpiz2o-1.0.0**. Potrjena strokovna specifikacija 1.0 je vsebinski vir. Paket deluje sinhrono v Node.js in brskalniku. [Paket in podatkovna pogodba](packages/pension-engine/README.md) · [Potrjena strokovna specifikacija](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md)

## Kaj je izvedeno

- Koledar, normalizacija priznane ZD, PD in PDBD, presečni dan, kvalificirana obdobja, dokup in ločeni hipotetični scenariji.
- Najzgodnejši datum izpolnitve pogojev po starostnih poteh A in B, ločena predčasna pot, obravnava varstva po 159. in 160. členu ter ločeni datumi uveljavitve in podprtega začetka izplačevanja.
- Odmerni odstotek, ugodnejše vrednotenje po potrjenih režimih, zgodovinske točke, meja treh let, dodatki in trajni malus. Za pokojninsko osnovo je na voljo informacija o obračunskem obdobju in izločitvah.
- Podprta prva veja izplačila 40 %, prehod na 20 %, ohranitev priznane podlage in zaznava ponovne vključitve po že priznani polni pravici.
- Strukturirana sled izida do člena, odstavka, časovne različice pravila, pravilne letne lestvice in pripadajočih vmesnih korakov. Vse računske odvisnosti so znotraj paketa. Zasebni vhod, rezultat in razlagalna sled ostanejo pri odjemalcu.

## Preverjanja

| Skupina | Izvedenih | Uspešnih |
| --- | ---: | ---: |
| D01–D18 · datumi, letni pogoji in prehodi | 18 | 18 |
| P01–P12 · predčasna, dokup in malus | 12 | 12 |
| O01–O20 · redna in ugodnejša odmera | 20 | 20 |
| R01–R17 · dodatki, izplačevanje in validacija | 17 | 17 |
| T01–T16 · meje in strokovni statusi | 16 | 16 |
| Dodatni preizkusi podatkovne pogodbe, kataloga in izolacije | 12 | 12 |
| **Skupaj** | **95** | **95** |

Ukaz `npm test --prefix packages/pension-engine` je končal s 95 uspešnimi testi, brez neuspešnih ali preskočenih. Pokritost vseh 83 ID-jev preverja poseben test. Pričakovani datumi, odstotki in statusi so zapisani v testih na podlagi strokovne matrike in potrjenih popravkov. V primerih, kjer je matrika zahtevala dopolnitev, so uporabljene izrecne sintetične predpostavke. Denimo D07 določi nadaljnje neprekinjeno zavarovanje, R08 prvi dan izplačila in R14 loči hipotetično trajanje od potrjene dobe. [Matrika primerov](PREGLED_SPECIFIKACIJ_ZPIZ-2O.md)

Ločeni ponovljivi preizkus `python packages/pension-engine/test/browser_smoke.py` je za D01 v Chromiu z izklopljeno povezavo vrnil enak strukturiran izid in enako sled kot v Node.js. Med samim izračunom ni bilo omrežnih zahtev. Ponovni zagon obstoječega preizkusa demonstracije `python test_demo.py` je izpisal `OK`.

## Odstopanja, omejitve in odprta vprašanja

- Odstopanj od potrjenih pričakovanj v izpeljanih testih ni bilo. Kadar manjka pravno odločilen podatek, jedro vrne razlog in status za posamezno polje. Pri časovno občutljivi poznejši uveljavitvi zahteva preveritev, če podatki o veljavnem režimu na ta dan ne zadoščajo. Pri nezavarovani osebi upošteva potrjeni datum izplačila ali standardni dokazljivi scenarij brez retroaktivnega zahtevka. Za drugačne retroaktivne primere je potrebna dodatna podlaga.
- Odprta sta le že evidentirana pravna podprimera za to izdajo. To sta kompleksna zgodovina s prekinitvami in nepotrjenim bonusnim blokom ter natančni pravno odločilni dan dopolnitve starosti pri rojstvu 29. februarja. Primeri T13 in T16 preverjajo usmeritev na strokovni pregled. [Odprti podprimeri](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md#vprašanja-za-potrditev)
- Znižanje starosti, izračun po predhodnih predpisih ter ponovna vključitev po že priznani polni pokojnini so ločene funkcionalnosti. Pokojninska osnova, denarna višina pokojnine, strošek dokupa in finančna primerjava pridejo v poznejših modulih.
- Obe prihodnji aplikaciji imata pripravljeno isto javno pogodbo paketa. Stari statični prototip še prikazuje demonstracijske vsebine. Izvedeno je bilo preverjanje jedra v brskalniku, povezava z dejanskima odjemalcema pa je integracijski korak. [Predaja projekta](HANDOFF.md)
