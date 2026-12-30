# Načrt implementacije prvega računskega modula

**Status načrta.** Nosilec projekta je potrdil načrt in izvedbo samostojnega paketa JavaScript na podlagi strokovne specifikacije **1.0**. Dejanska izvedba in preizkusi so zapisani v poročilu. [Poročilo o implementaciji](POROCILO_IMPLEMENTACIJE_RACUNSKEGA_MODULA.md) [Potrjena specifikacija 1.0](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md) · [Arhitektura](ARCHITECTURE.md) · [Matrika testnih primerov](PREGLED_SPECIFIKACIJ_ZPIZ-2O.md)

## 1. Obseg prvega modula

- Primarni izhod je najzgodnejši datum izpolnitve pogojev za starostno upokojitev in preostali čas od izrecno podanega dneva izračuna. Kjer so podatki zadostni, posebej vrnemo predvideno uveljavitev oziroma pridobitev pravice ter začetek izplačila.
- Dodatni izhodi so predčasna pokojnina s trajnim malusom, odmerni odstotek z rednim in ugodnejšim vrednotenjem, potrjeni odmerni dodatki ter presoja izplačila 40 % in nadaljevanja z 20 % v podprtih primerih. Obračunsko obdobje in pravilo izločanja let sta informativni polji.
- Prvi modul uporablja standardne poti brez izračuna znižanja starostne meje. Potrjeno že uporabljeno znižanje je vhod za presojo namena. Pri nepodprti posebnosti je na izrecno zahtevo mogoč ločen označen standardni scenarij po specifikaciji 1.0. Pri varstvu po 159. ali 160. členu ZPIZ-2O vrnemo prepoznano vejo in ohranimo dokazljive zgodovinske podatke.
- Naslednje funkcionalnosti imajo lastno specifikacijo. Izračun po predhodnih predpisih, znižanje starosti, ponovna vključitev po že priznani polni pokojnini, pokojninska osnova, bruto in neto znesek, strošek dokupa ter finančna primerjava več datumov.

## 2. Predlagana tehnična izvedba

Predlagam samostojen paket JavaScript z moduli ES, na primer `packages/pension-engine/`, in avtomatizacijo z vgrajenim orodjem `node:test`. Isti moduli se lahko izvajajo v brskalniku in preizkusijo v Node.js. Trenutni statični prototip ostane ločen. Integracijski korak pozneje doda paket v izgradnjo spletne aplikacije, pri čemer oba paketa aplikacije uporabita isto različico jedra in kataloga. Oblika paketa in izbira orodja za preizkuse sta potrjeni.

| Sestavni del | Odgovornost |
| --- | --- |
| Javni vmesnik paketa | Sprejme lokalni vnos v dokumentirani in preverljivi obliki, izrecni referenčni dan in različico kataloga pravil. Vrne strukturiran izid po posameznih izhodih, potrebne dopolnitve in sledi. Oblika vhoda in izhoda ima lastno različico. |
| Koledar in priznane dobe | Koledarski datum brez ure ali časovnega pasu, odmik od izvirnega datuma in ločeno zakonsko seštevanje dob po 135. členu. Obravnava preseke, prekinitve, prekrivanja in prepreči dvojno štetje dokupa. Ohranijo se ZD, PD in PDBD ter dejanski ali hipotetični izvor. |
| Upravičenost in časovnica | Poišče prvi veljavni dan po alternativnih starostnih in predčasnih poteh, upošteva prehode ter loči dosego pogojev, uveljavitev in izplačevanje. Presoja se po mejnih dneh pravil in datumih dosege pogojev, z dodatnim preverjanjem dneva pred kandidatom ob testiranju. |
| Odmera | Redna osnova za odmerni odstotek, ugodnejši bloki po režimih, skupno trajanje, potrjeni dodatki, trajni malus in obračunsko obdobje. Stopnje vodimo v celih stotinkah odstotne točke. Pri množenju zaradi malusa ohranimo natančnost do dokumentirane zaokrožitve. |
| Izplačilo dela pokojnine | Ločena presoja prvega izplačila 40 %, pogojev, začetka po zahtevi, skupnega trajanja, prehoda na 20 % in ohranitve podlage. Prepozna primer ponovne vključitve za ločeno obravnavo. |
| Katalog pravil | Podatki o potrjenih normah, časovnih različicah, pravnih virih in namenskih prehodih. Jedro izbere ustrezni zapis za dogodek znotraj izrecno izbrane različice kataloga. |
| Odjemalca | Javna brezplačna aplikacija in profesionalni vmesnik pretvorita svoje vnose v isti format in bereta isti izid. Dostop do funkcij, obrazce, razlago in prikaz obravnavata zunaj modula. |

Jedro je deterministično in sinhrono. Vire časa, podatke in različico pravil dobi v vhodu, zato je mogoče isti izračun ponoviti v drugem okolju. Izračun teče brez odvisnosti od brskalniškega dokumenta, strežnika, omrežja, shrambe ali modela AI. Oba odjemalca prikažeta lokalno izračunana dejstva. AI lahko obdeluje samo pregledane javne vsebine, brez osebnih vhodov, izidov ali oznak pravil, izpeljanih iz osebnega primera.

## 3. Različice pravil in sled posameznega rezultata

- **Vhod.** Vsebina scenarija, referenčni dan, časovnica po vrstah dobe, potrjenost in izvor podatkov brez osebnih identifikatorjev, oznaka dejanskega ali hipotetičnega scenarija ter različica kataloga. Na primer isti primer z dokupom in brez njega vodimo kot dva ločena scenarija.
- **Zapis pravila.** Stabilni identifikator pravila, njegova različica, pravni vir z neposredno povezavo, člen in odstavek, začetek veljavnosti in uporabe, konec uporabe, dogodek, na katerega se uporablja, prednost potrjene prehodne izjeme ter strokovni status. Za projektno razlago zabeležimo tudi sklic na potrjeno odločitev v specifikaciji. Sprejeto prihodnje pravilo je dejavno od začetka uporabe. Katalog ob izdaji preverimo na vrzeli ter prekrivanja znotraj iste poti brez določenega vrstnega reda.
- **Sled izida.** Vsaka datumska in številčna vrednost se sklicuje na različico jedra, različico kataloga, uporabljene vnose in predpostavke, identifikatorje ter različice odločilnih pravil, pravne člene in pot izračuna. Sled vključuje relevantni dan presoje, prage po vrstah dobe, zavrnjene konkurenčne datume z razlogi, prirastek vsake odmere in pravilo zaokrožitve, kjer se uporabi. Ostane lokalna in brez priimkov, EMŠO, kopij dokazil ali drugih nepotrebnih podatkov.
- **Status na ravni polja.** Ločimo potrjeni informativni izid, pogojni scenarij, manjkajoči vhod, neizpolnjeni pogoj, funkcionalnost zunaj obsega in strokovni pregled. Pri možnosti zgodnejšega datuma zaradi manjkajočega pravila, podatka ali posebnosti se osebni najzgodnejši datum ne potrdi. Če negotovost vpliva samo na odmero, lahko ostane neodvisno dokazljiv datum. Sprememba vnosa razveljavi prikaz prejšnjega izida.
- **Odprta podprimera.** Pri kompleksni zgodovini s prekinitvijo in nepotrjenim nedopolnjenim blokom zadržimo priznan del dobe, odvisno odmero pa označimo za strokovni pregled. Pri rojstvu 29. februarja zabeležimo tehnični kandidat in zadržimo osebni datum, če pravna izbira dneva spremeni prvi možni datum. Preostali izračuni ostanejo uporabni. [Evidenca odprtih vprašanj](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md#vprašanja-za-potrditev)

Za poznejšo pokojninsko osnovo predvidimo samostojno obdelavo letnih osnov in valorizacije. Modul za višino pokojnine uporabi potrjeni odmerni odstotek, malus ter izračunano osnovo. Finančna primerjava na istih pravilih izvede več neodvisnih scenarijev in združi izide. Nove funkcije ne spreminjajo vhodnih zahtev za obstoječi izračun upravičenosti.

## 4. Zaporedje implementacije po potrditvi

| Korak | Naloga | Merilo dokončanja |
| --- | --- | --- |
| 1 | Določiti podatkovni pogodbi in katalog pravil, popisati 83 primerov iz matrike, določiti pričakovanja po poljih in dodati kontrolo celovitosti kataloga ter testnega popisa. | Vsak ID primera ima predviden avtomatizirani preizkus. Vsako potrjeno pravilo ima sledljiv vir, datum uporabe in povezane primere. |
| 2 | Izvesti koledar, validacijo in razvrščanje dob, doseganje pragov, dokup ter zaznavo obeh odprtih podprimerov. | Obletnice in koledarski odmiki od istega izhodišča so stabilni. Nedoločene dobe, nerešeni ostanki in že upoštevani dokupi imajo pričakovani status. |
| 3 | Izvesti starostno in predčasno upravičenost, presojo vsakokratnega leta, varstvo po 159. in 160. členu ter ločene datumske izhode. | Prehodne meje, konkurenčni kandidati ter zgodnejša datuma D11 in D12 so preverjeni. Prikaz varovanih primerov se ne opira na izračun zunaj obsega. |
| 4 | Izvesti redno in ugodnejšo odmero, dodatke glede na priznanje pravice, trajni malus in informacijo o pokojninski osnovi. | O02, O03, P09, prehod v 2035 pri D12 ter zgodovinski 10-točkovni primer imajo natančne pričakovane izide in sledi. |
| 5 | Izvesti podprto vejo 40 % in nadaljevanje z 20 % ter izhod za ločeno obravnavo ponovne vključitve. | Testi pokrijejo zahtevo, najzgodnejši začetek, skupno omejitev, podlago in učinek namena otrok oziroma vojaškega roka. |
| 6 | Preveriti celoten paket, ponovljivost, izolacijo in isto pogodbo z dvema preskusnima odjemalcema za predvideni različici. | Isti primer z istim vhodom, referenčnim dnem in katalogom pri obeh preskusnih odjemalcih vrne enak izid in sled. Pred povezavo z dejanskim vmesnikom nosilec projekta pregleda rezultate in primere s strokovnim statusom. |

## 5. Avtomatizirani regresijski testi

Matrika vsebuje **67 izvirnih in 16 dopolnilnih primerov**. Vsak ID bo povezan z najmanj enim avtomatiziranim testom ali naborom parametriziranih preverjanj. Pri pričakovanjih velja potrjeni popravek iz specifikacije 1.0. Oznaka **N** v matriki označuje napako v izvirni prilogi, zato za D11, D12 in O02 velja popravljeni rezultat. [Referenčni popravki](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md#5-potrjeni-popravki-testov-in-merila-prikaza) · [Matrika primerov](PREGLED_SPECIFIKACIJ_ZPIZ-2O.md#pregled-vsakega-primera)

| ID | Število | Regresijska pokritost |
| --- | ---: | --- |
| D01–D18 | 18 | Starost in doba, letne meje, najzgodnejši datum, uveljavitev in prehodi. |
| P01–P12 | 12 | Predčasna pot, malus, dokup in različne vrste dobe. |
| O01–O20 | 20 | Redna odmera, zgodovinske stopnje, ugodnejši bloki in meja treh let. |
| R01–R17 | 17 | Dodatki, sprememba namena, 40 % in 20 %, varstvo pravic, nepopolni in neskladni vhodi. |
| T01–T16 | 16 | Koledarski robovi, prehodne določbe, preseki, dolžina bonusnih blokov, začetek izplačevanja in strokovno preverjanje. |

- Pri testu s potrjenim datumom ali odstotkom preverimo natančno vrednost, status in sled do pravila. Pri paru zgodnejša/poznejša uveljavitev potrdimo, da se prvi datum ohrani in se odmera računa za ustrezno leto. D11 in D12 imata preverjanja za oba scenarija.
- Pri potrjenem pravilu z nedokončanim testnim vhodom iz matrike pripravimo popoln izmišljeni vhod, ki ohrani pomen primera, in zabeležimo dodano predpostavko. Prvotni nepopolni vhod po potrebi dobi svoj negativni test. Primer, ki potrebuje konkreten pravni podatek, avtomatizirano preveri status ali zahtevo za dopolnitev, dokler natančna vrednost ni potrjena.
- Pri odprtih podprimerih T13 in T16 avtomatiziramo pričakovani strokovni status in nedotaknjenost drugih dokazljivih polj. Pri pravicah zunaj obsega preverimo zaznavo ter ustrezen status. Preverjena števila, eksplicitni statusi in dejansko nepokrita pričakovanja se v poročilu ločijo.
- Dodamo preizkuse meja pravil dan pred, na dan in dan po spremembi, prekrivanje in vrzeli v katalogu, ohranitev stare različice, enake izide v obeh odjemalcih in neodvisnost izračuna ob onemogočenem omrežju in izpadu AI. Pri poznejši vključitvi v brskalnik preverimo, da osebni podatki in razlagalna sled ne odidejo iz brskalnika.
- Ob vsaki spremembi pravil sta potrebna posodobitev kataloga z novo različico in poganjanje zadevnih ter splošnih regresijskih testov. Testni vhodi so izmišljeni. Pričakovanih pravnih izidov ne ustvarja isti izračun, ki ga preizkušamo.

## 6. Merila prevzema

Priprava na povezavo z vmesnikom je končana, ko potrdimo pokritost vseh 83 ID-jev, preverimo prehode, ponovljivost in neodvisnost odjemalca ter pri vsakem potrjenem rezultatu lahko prikažemo pravno določbo, različico kataloga in odločilni korak. Oba odprta podprimera morata vrniti usmeritev za strokovni pregled. Lastnik pravil pregleda zabeležene rezultate in odobri naslednji korak. Izvedeni obseg in odprti integracijski koraki so v poročilu.
