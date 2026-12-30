# Navodila za delo v repozitoriju AI Pension Studio

## Namen

AI Pension Studio pomaga ljudem v Sloveniji razumeti pogoje za starostno upokojitev, preveriti uradne vire in se pripraviti na posvet z ZPIZ. Uporabniku jasno povej, kje se informativna razlaga konča in kdaj mora o njegovi pravici odločiti pristojni organ.

## Veljavna podlaga za računski modul

Nosilec projekta je potrdil [strokovno specifikacijo 1.0](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md). Ta določa pravila in obseg prvega računskega modula. Ob razlikah med starejšimi opisi računskih funkcij in specifikacijo velja specifikacija 1.0. Stanje izvedbe in potrebne odobritve spremljaj v [predaji](HANDOFF.md).

Uporabnik je potrdil načrt in samostojni paket JavaScript. Jedro, katalog in 83 avtomatiziranih referenčnih primerov so v paketu. Ohrani potrjena pričakovanja, vključno s statusi strokovnega pregleda. Zaprtih strokovnih odločitev in potrjenih testnih izidov ne spreminjaj samostojno. [Paket](packages/pension-engine/README.md) · [Načrt implementacije](NACRT_IMPLEMENTACIJE_RACUNSKEGA_MODULA.md)

## Pravila razvoja

- Pred posegom preveri stanje repozitorija in preberi ustrezna poglavja [zasnove](CONCEPT.md), [načrta funkcij](FEATURES.md) in [arhitekture](ARCHITECTURE.md). Loči predloge od potrjenih odločitev in že izvedenih funkcij.
- Spremembe omeji na nalogo. Ohrani obstoječe delo drugih. Pri dokumentacijskih nalogah ne spreminjaj kode. Na obstoječe razlage se sklicuj s povezavami.
- Besedila za uporabnike piši v jasni slovenščini. Upoštevaj [smernice za uporabniški vmesnik](UI_UX.md) in cilj WCAG 2.2 AA.
- Računsko jedro naj bo samostojen deterministični modul z isto pogodbo za javno brezplačno in profesionalno aplikacijo. Deluje brez odvisnosti od uporabniškega vmesnika, omrežja ali AI. Izračun poteka v brskalniku po strokovno potrjenih pravilih. Osebni vnosi, rezultati in iz njih izpeljane oznake ostanejo lokalni. Ohrani pregledano razlago tudi ob izpadu AI.

## Delo s prototipom

Potrjene odločitve so v [zasnovi](CONCEPT.md), trenutno vedenje in merila za prihodnjo izdajo pa v [funkcijah](FEATURES.md). Če manjka pravilo ali podatek za izračun, zapiši odprto vprašanje za nosilca projekta. Iz učnih primerov ne izpeljuj pravnih pravil. Prenos kode na GitHub sam po sebi ne dovoljuje javne objave aplikacije.

Iz korena repozitorija zaženi lokalni strežnik z ukazom `python -m http.server 3000 --bind 127.0.0.1 --directory web`. V drugem terminalu iz iste mape zaženi `python test_demo.py`. Test potrebuje Python 3, paket Playwright in izvršljivo datoteko `chromium` na poti PATH. Ob uspehu izpiše `OK`.

Test preverja osnovno pot skozi prototip. Ne potrjuje pravne pravilnosti, izračunov, dostopnosti z bralnikom zaslona ali varnosti prihodnjih integracij.

## Pravna natančnost

- AI sme pojasniti uporabljena pravila. Nikoli mu ne prepusti izbire pravil, dopolnjevanja vnosov ali določanja in popravljanja datuma. Če podatki ali potrjena pravila ne zadoščajo, ne prikaži niti približnega datuma.
- Vsako trditev o pogojih, rokih ali višini pravice preveri v besedilu predpisa za ustrezno obdobje na [PISRS](https://pisrs.si/) in preveri pojasnila [ZPIZ](https://www.zpiz.si/). Upoštevaj prehodne določbe. Navedi neposredno povezavo, člen ali razdelek, obdobje uporabe in datum pregleda.
- Razlikuj med zavarovalno dobo, pokojninsko dobo in pokojninsko dobo brez dokupa. Iz skupnega števila let zaposlitve ne sklepaj o datumu upokojitve.
- AI sme poenostaviti pregledano besedilo ob ohranitvi pogojev in izjem. Vire prevzemi iz pregledanega kataloga. Vsebine brez dejanskega strokovnega pregleda ne označi kot odobrene.
- Za vsak rezultat zabeleži člen in odstavek, identifikator uporabljene različice pravila in kataloga, relevantni dan, predpostavke in odločilni korak. Sled ostane lokalna. Ob manjkajočih podatkih ali nasprotujočih si virih izpusti nezanesljivo oceno, pojasni omejitev in predlagaj konkretno vprašanje za ZPIZ. Kompleksna zgodovina s prekinitvami in pravno odločilni rojstni dan 29. februarja ostaneta napotitvi na strokovni pregled po specifikaciji.

## Osebni podatki in varnost

- Upoštevaj [varnostne zahteve](SECURITY.md). Za izbiro teme ne zahtevaj identifikatorjev ali dokazil. Pred novo obdelavo osebnih podatkov dokumentiraj namen, pravno podlago, najmanjši potrebni obseg, prejemnike, roke brisanja in pravice posameznika po GDPR.
- Ponudniku AI pošlji le pregledano javno besedilo in vnaprej določeno navodilo. Osebnih podatkov in skrivnosti ne zapisuj v dnevnike, repozitorij ali prijave napak. Ključe hrani na strežniku.
- Za primere in teste uporabljaj izmišljene podatke. Izhod modela prikaži kot besedilo in preveri oznake virov.

## Testiranje in zaključek

1. Iz korena zaženi `npm test --prefix packages/pension-engine`. Za spremenjeno vedenje dodaj ali posodobi teste po merilih sprejema. Zaženi ustrezne obstoječe projektne ukaze. Pri spremembah dokumentacije preveri povezave in skladnost navodil.
2. Pri preverjanju [obsega računskega modula](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md) vključi že sprejeto prihodnjo spremembo, izključitev nesprejetega predloga in nepodprto kombinacijo okoliščin. Preveri tudi preostali čas ob koncu meseca in v prestopnem letu. Pri spremembi pravil preveri dan pred začetkom uporabe, prvi dan uporabe in dan po njem. Uporabi strokovno preverjene pričakovane rezultate. Preveri tudi manjkajoče in prekrivajoče se vire.
3. Pri spremembah AI preveri izpad storitve, izmišljeno navedbo vira, izpuščeno izjemo in morebitno razkritje podatkov. Po spremembi modela ali navodil pred objavo zagotovi strokovni pregled vzorčnih odgovorov.
4. Pri spremembah vmesnika preveri uporabo s tipkovnico, bralnikom zaslona in pri 200-odstotni povečavi.
5. Preglej končni seznam sprememb. Poročaj, kaj je uspelo, kaj je odpovedalo in katerih preverjanj nisi izvedel ter zakaj.
