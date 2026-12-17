# Arhitektura

## Obstoječi prototip

[Edina stran aplikacije](web/index.html) vsebuje HTML, CSS, JavaScript in učne primere. Brskalnik izbere primer po temi in letu. Seznam vprašanj hrani v pomnilniku strani. Lokalni strežnik le streže datoteke iz mape `web`. Prototip nima podatkovne zbirke, računskega modula, strežniškega API-ja ali povezave z modelom AI.

## Predlog za nadaljnji razvoj

Za vsebinski del [prve izdaje](FEATURES.md) predlagamo eno spletno aplikacijo z ločenimi moduli. Programski jezik, ponudnik modela in gostovanje ostajajo odprti. Za začetni katalog zadoščajo različice pregledanih vsebinskih datotek.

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

## Lokalni izračun v prvi izdaji

Brskalnik naloži javna pravila brez osebnih parametrov. Ločen modul v brskalniku preveri ročne vnose, uporabi ustrezno različico pravil in vrne informativni datum ali razlog, zakaj izračun ni mogoč. Izračun mora delovati tudi ob izpadu AI. Pri izbiri pravil ne uporabi leta iz demonstracijskega primera.

Zahteva za poenostavitev nastane samo iz izbire javne vsebine. Strežnik dobi oznako teme, obdobje javne razlage in vrsto zahteve. Podatki iz obrazca in rezultat ostanejo izključno v pomnilniku strani.

Za enake vhode in isto različico strokovno potrjenih zakonskih pravil mora modul vedno vrniti isti izid. Poleg datuma vrne podatke o odločilnih pogojih. Če ne more preveriti vseh pogojev, ki bi lahko vplivali na najzgodnejši datum, vrne samo razlog in seznam potrebnih dopolnitev.

Brskalnik sestavi pojasnilo iz lokalnega izida in poenostavljenih javnih razlag AI. Povezavo med osebnim primerom in odločilnimi pogoji ustvari lokalno. Modelu ne pošlje niti seznama pogojev, izbranih na podlagi osebnih podatkov. Odgovor AI ne vstopa v izračun.
