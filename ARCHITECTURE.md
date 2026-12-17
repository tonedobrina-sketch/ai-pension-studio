# Predlog arhitekture

Za [prvo izdajo](FEATURES.md) predlagamo eno spletno aplikacijo z ločenimi moduli. Programski jezik, ponudnik modela in gostovanje ostajajo odprti. Za začetni katalog zadoščajo različice pregledanih vsebinskih datotek.

## Odgovornosti in tok podatkov

1. **Uporabniški vmesnik** prikaže teme in strežniku pošlje oznako teme, izbrano obdobje in vrsto zahteve.
2. **Strežniški modul** preveri dovoljene vrednosti in poišče objavljeno različico vsebine za izbrano obdobje. Če izbira ni enolična, vrne stanje »Potreben je pregled«.
3. **Katalog** vrne osnovno razlago, vprašanja za posvet in vire. Osnovni prikaz deluje brez klica modela.
4. **Modul AI** na zahtevo pripravi poenostavitev iz pregledanega odlomka. Strežnik preveri obliko odgovora in skladnost oznak virov. Povezave vedno sestavi iz kataloga.
5. **Prikaz rezultata** ohrani osnovno razlago. Ob časovni prekoračitvi ali neveljavnem odgovoru izpusti poenostavitev in vrne stanje »Na voljo je osnovna razlaga«.

## Upravljanje virov

Zapis vsebuje oznako teme, različico, naslov in URL vira, člen ali razdelek, obdobje veljavnosti, datum pregleda, status odobritve ter pregledano besedilo. Datum pregleda in začetek veljavnosti imata ločena pomena.

Kot izhodišči za uredniški pregled uporabimo [ZPIZ](https://www.zpiz.si/) in [Pravno-informacijski sistem RS](https://pisrs.si/). Ob spremembi predpisa urednik pripravi novo različico in preveri prehodne določbe. Staro različico ohrani za ustrezna pretekla obdobja. Pred objavo preverimo vrzeli, prekrivanja in povezave.

## Preverjanje pravilnosti

Samodejni testi naj pokrijejo izbiro različice na mejnih datumih, zavrnitev neodobrene vsebine in izpad modela. Pravilna oznaka vira sama ne dokazuje pravilnosti povzetka. Strokovnjak naj primerja vzorčne odgovore z izvirniki po vsaki spremembi modela ali navodil.

Morebitne osebne izračune naj izvaja ločen modul z različicami pravil. Za ponovljivost naj rezultat navede uporabljene predpostavke in različico pravil.
