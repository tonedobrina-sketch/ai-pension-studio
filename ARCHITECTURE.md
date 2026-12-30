# Arhitektura

## Obstoječi prototip

[Edina stran aplikacije](web/index.html) vsebuje HTML, CSS, JavaScript in učne primere. Brskalnik izbere primer po temi in letu. Seznam vprašanj hrani v pomnilniku strani. Lokalni strežnik le streže datoteke iz mape `web`. Prototip nima podatkovne zbirke, računskega modula, strežniškega API-ja ali povezave z modelom AI.

## Podlaga za nadaljnji razvoj

Računski obseg določa [strokovna specifikacija 1.0](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md). Tehnično izvedbo določata potrjeni načrt in poročilo. [Načrt implementacije](NACRT_IMPLEMENTACIJE_RACUNSKEGA_MODULA.md) · [Poročilo o izvedbi](POROCILO_IMPLEMENTACIJE_RACUNSKEGA_MODULA.md) Vsebinski katalog vsebuje pregledane javne razlage. Katalog računskih pravil je ločen ter vsebuje norme, časovne različice in pravne vire. Ponudnik modela in gostovanje javne vsebine sta poznejši odločitvi.

## Javne vsebine in poenostavitev z AI

1. **Uporabniški vmesnik** prikaže teme in strežniku pošlje oznako teme, izbrano obdobje in vrsto zahteve.
2. **Strežniški modul** preveri dovoljene vrednosti in poišče objavljeno različico vsebine za izbrano obdobje. Če izbira ni enolična, vrne stanje »Potreben je pregled«.
3. **Katalog** vrne osnovno razlago, vprašanja za posvet in vire. Osnovni prikaz deluje brez klica modela.
4. **Modul AI** na zahtevo pripravi poenostavitev iz pregledanega odlomka. Strežnik preveri obliko odgovora in skladnost oznak virov. Povezave vedno sestavi iz kataloga.
5. **Prikaz rezultata** ohrani osnovno razlago. Ob časovni prekoračitvi ali neveljavnem odgovoru izpusti poenostavitev in vrne stanje »Na voljo je osnovna razlaga«.

## Upravljanje virov javnih vsebin

Zapis vsebuje oznako teme, različico, naslov in URL vira, člen ali razdelek, obdobje veljavnosti, datum pregleda, status odobritve ter pregledano besedilo. Datum pregleda in začetek veljavnosti imata ločena pomena.

Kot izhodišči za uredniški pregled uporabimo [ZPIZ](https://www.zpiz.si/) in [Pravno-informacijski sistem RS](https://pisrs.si/). Ob spremembi predpisa urednik pripravi novo različico in preveri prehodne določbe. Staro različico ohrani za ustrezna pretekla obdobja. Pred objavo preverimo vrzeli, prekrivanja in povezave.

## Preverjanje javnih razlag

Samodejni testi naj pokrijejo izbiro različice na mejnih datumih, zavrnitev neodobrene vsebine in izpad modela. Pravilna oznaka vira sama ne dokazuje pravilnosti povzetka. Strokovnjak naj primerja vzorčne odgovore z izvirniki po vsaki spremembi modela ali navodil.

## Lokalni računski modul

Izračun je izveden v samostojnem paketu JavaScript z moduli ES. Jedro 1.0.1 uporablja podatkovno pogodbo 1.0 in izrecno različico kataloga. [Paket in podatkovna pogodba](packages/pension-engine/README.md) · [Poročilo o popravkih](POROCILO_POPRAVKOV_RACUNSKEGA_JEDRA.md)

Javna brezplačna in profesionalna različica uporabljata isto jedro, isto pogodbo vhoda in izhoda ter isti različici jedra in kataloga pravil za primerljive izide. Vsak odjemalec lokalno prilagodi format svojih obrazcev in oblikuje prikaz. Izbira funkcij in profili uporabnikov so naloga odjemalca. Ločevanje različic aplikacije tako ne povzroča dveh kopij pokojninske logike.

Jedro prejme normalizirani scenarij, referenčni dan in izrecno različico kataloga. Samostojno preveri vhod, določi veljavna pravila po datumih dogodkov, izračuna upravičenost, odmero in podprte izide izplačevanja. Vrne strukturirane vrednosti, predpostavke in status vsakega izhoda. Za sporni podprimer vrne usmeritev za strokovni pregled. V jedru ni odvisnosti od uporabniškega vmesnika, ure naprave, zaledja, shrambe, omrežja ali modela AI.

Časovnica pripravi kumulativne vsote priznanih odsekov in dokupov za vsako vrsto dobe. Iskanje praga in referenčni seštevek uporabljata isto funkcijo dobe, vsak prag pa se poišče enkrat v posameznem izračunu. Presoja hkrati vodi morebitni zgodnejši datum in datum, do katerega so pogoji dokazljivo izpolnjeni. Ob nezadostni zgodovini je lahko določen samo drugi.

### Ločitev zasebnega izračuna od javne vsebine

Brskalnik dobi različico javnega kataloga brez osebnih parametrov. Vnose, rezultate in razlagalno sled hrani lokalno v pomnilniku. Lokalne oznake izbranih pravil, kadar izhajajo iz osebnega primera, ostanejo v brskalniku.

Zahteva za poenostavitev uporablja le javno vsebino. Brskalnik lokalno poveže izračun in pregledane javne razlage, ki jih uporabnik izbere. AI ne določa pravil niti datumov, izpad te storitve pa ne ovira lokalnega izračuna.

### Sledljivost in različice

Ločimo različico strokovne specifikacije, različico jedra, različico kataloga in časovno različico posameznega pravila. Zapis pravila nosi stabilno oznako, različico, povezavo do vira, člen in odstavek, obdobje veljavnosti in uporabe, vrsto pravnega dogodka ter sklic na potrjeno projektno razlago, kjer se uporablja. Ob časovnem prehodu lahko isti izračun uporabi več pravil istega izbranega kataloga, po eno ustrezno za posamezno pot in dogodek.

Za vsako določljivo vrednost izhod vrne lokalno sled z identifikatorji odločilnih pravil, sprožilnim datumom, predpostavkami in merljivimi vmesnimi koraki. Jedro samo ustvari sklice med zapisi ter v sled vpiše le potrebna normalizirana polja. Katalog se ob nalaganju preveri tudi glede časovne pokritosti pravil. Rezultat poleg oznake kataloga vključuje natančno identiteto vsebine `versions.catalogContent`, ki omogoča primerjavo med brskalnikom in Node.js. Manjkajoča podlaga povzroči delni izid ali usmeritev za strokovni pregled.

### Razširitve

Pri prihodnjem modulu za pokojninsko osnovo dodamo letne osnove in valorizacijo na novi vhodni pogodbi. Izračun višine pokojnine uporabi potrjeno osnovo, odmerni odstotek in malus. Finančna primerjava izvede neodvisne scenarije z istim jedrom ter združi datume in zneske. Vsaka od teh funkcij ima svoje podatke in merila, obstoječi izračun upravičenosti pa lahko ostane nespremenjen.

### Preverjanje jedra

V aplikacijo se pozneje vključi paket, ki je že preverjen brez uporabniškega vmesnika in AI. Oba odjemalca uporabita enake preizkuse podatkovne pogodbe. Ločeno preverjamo determinističnost, veljavnost pravnih virov, 83 referenčnih primerov, odsotnost omrežnih odvisnosti in lokalno obravnavo osebnih podatkov. [Regresijski načrt](NACRT_IMPLEMENTACIJE_RACUNSKEGA_MODULA.md#5-avtomatizirani-regresijski-testi)
