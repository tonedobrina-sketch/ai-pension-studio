# AI Pension Studio – potrjena strokovna specifikacija 1.0

Nosilec projekta je potrdil različico **1.0** kot podlago za razvoj prvega računskega modula. Datotečno ime je ohranjeno zaradi obstoječih povezav. Načrt izvedbe je potrjen. [Načrt implementacije](NACRT_IMPLEMENTACIJE_RACUNSKEGA_MODULA.md) · [Poročilo o izvedbi](POROCILO_IMPLEMENTACIJE_RACUNSKEGA_MODULA.md)

Specifikacija združuje strokovno prilogo *AI_Pension_Studio_ZPIZ-2O_strokovna_specifikacija.md* v različici 1.0, obstoječi opis standardnega primera in odločitve, ki jih je lastnik pravil potrdil po pregledu. Status posameznega pravila je ločen od obsega izdaje. Usmeritve V1–V14 in poznejša strokovna dopolnitev so vključene v pravila in pričakovane rezultate. Na koncu so navedeni le podprimeri, ki še zahtevajo strokovno potrditev. [Obstoječi projektni opis](SPEC_STAROSTNA_UPOKOJITEV.md) · [Primerjava in pregled vseh 67 testov](PREGLED_SPECIFIKACIJ_ZPIZ-2O.md)

## Potrjene odločitve

- Primarni rezultat prve izdaje je najzgodnejši datum izpolnitve pogojev za starostno upokojitev. Ločeno prikažemo dejansko ali predvideno uveljavitev pravice in začetek izplačevanja, kadar ju lahko določimo. Izdaja vključuje tudi možnost predčasne pokojnine, trajni malus, odmerni odstotek in obravnavo izplačila 40 % starostne pokojnine. Dejanski izračun pokojninske osnove, bruto in neto pokojnine ter stroška dokupa sodi v poznejši modul.
- Če posebna okoliščina lahko spremeni datum, osebni rezultat ostane brez datuma do presoje te okoliščine. Na izrecno zahtevo je dovoljen dodaten, jasno označen **standardni scenarij brez upoštevanja posebnosti**. Ta faza obravnava standardne primere brez izračuna znižanja starostne meje. Znižanje zaradi otrok, vojaškega roka, zgodnjega vstopa v zavarovanje in njihovih kombinacij dobi samostojno specifikacijo. Že uporabljeno znižanje upoštevamo kot potrjeno dejstvo za presojo poznejšega odmernega dodatka.
- V prehodu 2026–2034 pot B zahteva 40 let PDBD. Splošna pot 62 let in 40 let PD se uporabi od 1. 1. 2035. Pod temi pogoji pri 62 letih v letu 2029 s 37 leti PDBD in tremi leti novega priznanega dokupa obstaja možnost predčasne pokojnine z malusom, če ni druge poti do starostne.
- D11 in D12 imata potrjena zgodnejša datuma izpolnitve pogojev ter ločena scenarija poznejše uveljavitve. Pri **neprekinjenem kvalificiranem zavarovanju** 1. 1. 2035 ne prekine teka ugodnejšega vrednotenja. Nedopolnjeno polletje se lahko dokonča po prehodu. Za obe obdobji velja skupna omejitev treh let, kot določata 37/2 in 37/12. Za D12 je pri uveljavitvi 10. 2. 2035 potrjenih 76,00 %. [ZPIZ-2, 37/2 in 37/12](https://pisrs.si/pregledPredpisa?id=ZAKO6280)
- Izračun in povezovanje osebnega izida s pravili potekata deterministično v brskalniku. AI prejme samo pregledane javne razlage. Osebni vnosi, izid in iz njega izpeljane oznake pravil ostanejo lokalni. Ob izpadu AI se ohranita izračun in osnovna razlaga. [Varnostne zahteve](SECURITY.md)

## 1. Vhodi in koledar

**ZD** je zavarovalna doba, **PD** pokojninska doba in **PDBD** pokojninska doba brez dokupa. Za vsako vodimo priznani obseg v letih, mesecih in dnevih, vrsto, vir ter presečni dan z oznako, ali stanje velja na začetku ali ob koncu dne. Vhodi vključujejo datum rojstva, pretekle in prihodnje odseke zavarovanja s podlagami, podatke o dokupu in prostovoljni vključitvi, morebitne prekinitve, zadnji zavarovani dan, datum vložitve in pričakovano uveljavitev, kjer vplivajo na izbrani izhod.

Za odmero potrebujemo še potrjeni datum 40 let PDBD oziroma PD, obdobja ugodnejšega vrednotenja, že vrednotene mesece in točke po režimih, podatke o prvi priznani pravici in o namenu vsake relevantne okoliščine ter zgodovino 40 % ali 20 %. Evidentiramo, ali je dokup že vštet in ali je priznan, plačan ali zgolj hipotetičen. Za pravno relevantne okoliščine velja nabor »da«, »ne«, »neznano«.

- **Tehnična koledarska konvencija.** Starost in koledarske premike računamo od izvirnega referenčnega datuma. Najprej določimo ciljno leto in mesec za celotni odmik, nato poskusimo uporabiti izvirni dan v mesecu. Če ta ne obstaja, uporabimo zadnji veljavni dan ciljnega meseca. Pri več odmikih od istega izhodišča se za vsakega vrnemo k izvirnemu datumu, zato 31. 1. + dva meseca da 31. 3. Pri 31. 1. + en mesec dobimo 28. oziroma 29. 2., pri 29. 2. + eno leto v neprestopnem letu pa 28. 2.
- **Zakonsko štetje dobe.** Pri seštevanju priznane ZD in PD 30 dni pomeni en mesec, 12 mesecev pa eno leto. Pri neprekinjeni polni vključitvi uporabimo potrjeno konvencijo obletnice. Na primer 40 let od začetka 19. 3. 1990 je dopolnjenih na začetku 19. 3. 2030 ob zavarovanju do vključno 18. 3. 2030. Pri razdrobljenih obdobjih seštevamo potrjene dobe. Če sta presečni dan ali obseg priznanega obdobja nejasna, zahtevamo dopolnitev podatka. Vsako dejansko obdobje se praviloma šteje enkrat. [ZPIZ-2, 7. in 129.–135. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)
- **Pravna preveritev 29. februarja.** Če pri osebi, rojeni 29. 2., natančen dan dopolnitve zahtevane starosti vpliva na prvi možni datum upokojitve, zahtevamo pravno potrditev. Koledarski premik v tem primeru poda tehnični kandidat, osebni najzgodnejši datum pa ostane nepotrjen do presoje.

Pri priznani polni obvezni vključitvi v običajnem primeru isti odsek šteje v ZD, PD in PDBD. Za ZRSZ je odločilna pravna podlaga dejanske vključitve in prispevkov. Sama evidenca brezposelnosti dobe ne ustvarja. Priznan novi dokup in navadna nova prostovoljna doba dopolnjujeta ZD in PD. Pri dokupu in prostovoljni dobi ohranimo zakonske zgodovinske izjeme. Pri tuji dobi, posebnih odsekih, kmetijski dobi, spornih prispevkih, krajšem času in poklicnem zavarovanju uporabimo potrjeno razvrstitev posameznega obdobja iz dokumentacije ZPIZ. Če razvrstitev manjka, obdobja ne pripišemo samodejno k PDBD in pojasnimo, kateri podatek je potreben. Modul PIZ ne odloča o pravici do nadomestila po ZUTD. [ZPIZ-2, 7/21–22, 129.–136. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

## 2. Upravičenost, prehodi in datumi

| Leto | A · starost ob 15 ZD | B · starost ob 40 PDBD, od 2035 ob 40 PD | Predčasna ob 40 PD | Malus na mesec |
| --- | --- | --- | --- | --- |
| 2026 | 65 let | 60 let | 60 let | 0,30 % |
| 2027 | 65 let | 60 let | 60 let | 0,30 % |
| 2028 | 65 let 3 mesece | 60 let 3 mesece | 60 let 3 mesece | 0,25 % |
| 2029 | 65 let 6 mesecev | 60 let 6 mesecev | 60 let 6 mesecev | 0,25 % |
| 2030 | 65 let 9 mesecev | 60 let 9 mesecev | 60 let 9 mesecev | 0,20 % |
| 2031 | 66 let | 61 let | 61 let | 0,20 % |
| 2032 | 66 let 3 mesece | 61 let 3 mesece | 61 let 3 mesece | 0,15 % |
| 2033 | 66 let 6 mesecev | 61 let 6 mesecev | 61 let 6 mesecev | 0,15 % |
| 2034 | 66 let 9 mesecev | 61 let 9 mesecev | 61 let 9 mesecev | 0,10 % |
| 2035 dalje | 67 let | 62 let | Nove pravice po 29. členu ni | Ni nove odmere po 38. členu |

Za vsak doseg praga 15 ZD, 40 PD in 40 PDBD vodimo datum ali dokazljivo mejo in stanje. V vsakem letu poiščemo prvi dan sočasne izpolnitve starosti in ustrezne dobe. Kandidata iz drugega leta znova presodimo po veljavnem režimu. Najzgodnejši datum je minimum veljavnih kandidatov A in B. Predčasno obravnavamo ločeno, kadar je zgodnejša in na ta dan ni starostne pravice. Zgodovinskega prvega datuma ne nadomesti datum poznejše uveljavitve. Primeri D11 in D12 so kontrola za iskanje po vseh letih. [ZPIZ-2, 7/30, 27., 29. in 38. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

- **Prehod 2025/2026.** Pri postopku, začetem do 31. 12. 2025, uporabimo 159/1. Pri pogojih, izpolnjenih do preseka brez vložene zahteve, preverimo 160/1–2. Pri dokupu iz 160/3 preverimo pravočasnost zahteve, učinek dobe na dosego pogojev in datum odločbe. Prva izdaja prepozna in označi primere po 159. in 160. členu. Izračun po predhodnih predpisih sodi v ločeno funkcionalnost. Če datum po starem režimu izkazuje dokumentacija, ga ohranimo kot potrjen podatek. Pri prikazu po novem režimu uporabimo pripadajoča pravila istega režima. Časovna oznaka B1 sama ne odloča o varstvu pričakovanih pravic. [ZPIZ-2O, 159., 160. in 166. člen](https://pisrs.si/Pis.web/pregledPredpisa?sop=2025-01-3161)
- **Pravica in izplačevanje.** Ločimo dan izpolnitve starosti in dobe, zadnji zavarovani dan, datum zahteve, predvideni dan pridobitve pravice in začetek izplačila. Za polno pravico praviloma zahtevamo prenehanje obveznega zavarovanja. Začetek izplačila pri zavarovani osebi ob prenehanju obravnava 111/1, pri nezavarovani ob uveljavitvi 111/2. Zaradi neznanega dneva zahteve ali posebne izjeme lahko izračun poda zgolj preverljiv vmesni prag. [ZPIZ-2, 108. in 111. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

## 3. Odmera po letu uveljavitve

| Leto | Osnovna odmera za 15 ZD | Polno nadaljnje leto PD | Preostalih 6 do manj kot 12 mesecev PD | Rednih 40 PD | Nominalno okno osnove |
| --- | --- | --- | --- | --- | --- |
| 2026–2027 | 29,50 % | 1,36 | 0,68 | 63,50 % | 24 let |
| 2028 | 30,00 % | 1,39 | 0,70 | 64,75 % | 26 let |
| 2029 | 30,00 % | 1,42 | 0,71 | 65,50 % | 28 let |
| 2030 | 30,00 % | 1,45 | 0,73 | 66,25 % | 30 let |
| 2031 | 30,00 % | 1,48 | 0,74 | 67,00 % | 32 let |
| 2032 | 30,00 % | 1,51 | 0,76 | 67,75 % | 34 let |
| 2033 | 30,00 % | 1,54 | 0,77 | 68,50 % | 36 let |
| 2034 | 30,00 % | 1,57 | 0,79 | 69,25 % | 38 let |
| 2035 dalje | 30,00 % | 1,60 | 0,80 | 70,00 % | 40 let |

Letni in polletni prirasti so v odstotnih točkah. Zakonski polletni prirastek iz 37/11 uporabimo iz tabele. Redna odmera se nadaljuje tudi nad 43 leti. Podlaga je celotna redna doba po izločitvi dobe, že vrednotene ugodneje. Po 37/13 prištejemo k PD, dopolnjeni po prenehanju ugodnejšega vrednotenja, relevantno PD, dopolnjeno do izpolnitve pogojev za ugodnejše vrednotenje, ki prej ni bila vrednotena, ker je krajša od šestih mesecev. Isto dobo uporabimo samo enkrat. Razvrstitev nepodprtih zgodovinskih ostankov presodimo ločeno. Pri neznani zgodovini ostane odmera nad 40 leti odprta, čeprav je standardni datum včasih dokazljiv. [ZPIZ-2, 30. in 37. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

### Ugodnejše vrednotenje

| Veja | Pravilo in status |
| --- | --- |
| B1 · 40 PDBD najpozneje 31. 12. 2025 | Uporabimo potrjeno projektno logiko starega sistema. Obdobje se začne ob izpolnitvi obeh pogojev za starostno pokojnino, presežek do tedaj se vrednoti redno. Enaka razmejitev velja za O11, kjer je 40 PDBD dopolnjenih do konca 2025 in je starostni pogoj prvič dosežen v 2026. Predhodno kvalificirano trajanje se všteva v skupno omejitev. Dobo in točke iz stare ureditve vodimo ločeno. |
| B2 · novi 40 PDBD 2026–2034 | Nadaljnja PDBD v obvezni vključitvi šteje po 1,50 odstotne točke za dopolnjenih šest mesecev, največ tri leta. Za nastanek bloka je odločilen pogoj dobe in obveznega zavarovanja. Starost, potrebna za polno pokojnino ali izplačilo 40 %, ni dodaten pogoj za bonus v B2. |
| B3 · od 1. 1. 2035 | Za nadaljnjo PD po 40 PD ob kvalificirani obvezni vključitvi velja 1,50 točke na dopolnjeno polletje. Pri neprekinjeni kvalificirani vključitvi se nedopolnjeni blok, začet do 31. 12. 2034, dokonča po 1. 1. 2035. Skupna meja 36 mesecev se s prehodom ne resetira. |
| Zgodovina in prekinitve | Štejemo dejansko dopolnjeno kvalificirano dobo v obveznem zavarovanju. Med prekinitvijo doba ne nastaja. Že dopolnjena doba in porabljeni del skupne triletne omejitve se ob ponovni vključitvi ohranita. Prvi dan, bloki, nepopolni deli in skupna poraba se vodijo po pravni različici. Za kompleksno zgodovinsko obdobje s prekinitvijo zahtevamo strokovni pregled samo, kadar način vrednotenja konkretnega odseka ali prenosa nepolnega bloka še ni potrjen. |

**Zakonsko pravilo za zgodovinski prehod.** Pri upravičencih po 161/3 ZPIZ-2O se upravičena PDBD do 31. 12. 2019 vrednoti po **1,00 odstotne točke za vsake dopolnjene tri mesece**. Od 1. 1. 2020 se kvalificirana doba vrednoti po **1,50 odstotne točke za vsakih dopolnjenih šest mesecev**. Pri neprekinjenem zavarovanju se še nevrednoteni ustrezni del pred spremembo prenese v vrednotenje po novi ureditvi v skladu s prehodnimi določbami. Pri seštevanju trajanja in točk ga štejemo enkrat. [ZPIZ-2O, 161/3](https://pisrs.si/Pis.web/pregledPredpisa?sop=2025-01-3161)

Najdaljše skupno kvalificirano obdobje je tri leta. Ob prehodih v 2020, 2026 ali 2035 se že porabljeni del te omejitve ohrani. Za 40 let PDBD pred 2026 ostane odločilen potrjeni začetek ugodnejšega vrednotenja po veji B1 in pripadajočih prehodnih določbah. Od 2035 uporabimo pravilo B3 in odmerno lestvico leta uveljavitve. Eno upravičeno leto pred 2020 prinese štiri trimestrske bloke oziroma 4,00 točke, dve leti po prehodu pa štiri polletne bloke oziroma 6,00 točk. Skupaj je to **10,00 odstotnih točk v treh letih**. [ZPIZ-2, 37/2 in 37/11–13](https://pisrs.si/pregledPredpisa?id=ZAKO6280) · [ZPIZ-2O, 161/3](https://pisrs.si/Pis.web/pregledPredpisa?sop=2025-01-3161)

Za isto obdobje uporabimo eno vrsto vrednotenja. Če je celotno kvalificirano obdobje ovrednoteno po novejši polletni stopnji, šest blokov prinese 9,00 točk. Pri mešanih zgodovinskih obdobjih seštejemo točke po pripadajočih stopnjah. V testih O09, O10, O12 in O18 ohranimo že potrjene vhodne točke (9,00, 3,00, 9,00 in 9,00) brez rekonstrukcije nepopolne zgodovine.

### Dodatki in malus

Dodatni odmerni odstotek se presoja ob uveljavitvi pravice do predčasne, starostne ali invalidske pokojnine. Pri potrjeni upravičenosti uporabimo 1,60 odstotne točke na otroka po 37/14 ter 0,80, 1,20, 1,60 ali 2,00 točke za obvezni vojaški rok pri pragovih 5, 9, 12 in 15 mesecev. Pred petimi meseci dodatka ni. Invalidska pokojnina ostane zunaj obsega izračuna te izdaje. [ZPIZ-2, 37/14–16](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

| Prvo priznanje | Pravilo o namenu |
| --- | --- |
| Pravica priznana od dne do vključno 31. 12. 2025 | Pri poznejšem uveljavljanju se namen lahko spremeni. Zakonska izjema 37/18 izrecno ureja posameznega otroka. Za predhodno uporabljeni vojaški rok velja potrjena strokovna razlaga projekta. Če je bilo v letu 2025 priznano izplačilo 40 % ob uporabi vojaškega roka za znižanje starosti, se pri prvi starostni pokojnini po prehodu vojaški rok lahko uporabi za dodatek ob izpolnjenih drugih pogojih. |
| Pravica priznana od vključno 1. 1. 2026 | Za posameznega otroka ali vojaški rok se ohrani prvotni namen. Znižanje starosti, uporabljeno pri priznanju izplačila 40 %, pri poznejši polni odmeri izključi dodatne točke za isto okoliščino. |

**Potrjeno strokovno merilo preseka.** Evidentiramo datum, od katerega je bila prva pravica priznana, in prvotni namen. Datum izdaje odločbe je v evidenci ločen in ne določa režima. [ZPIZ-2, 28. člen in 37/14–18](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

Pri predčasni pokojnini uporabimo osnovno odmero za leto uveljavitve in mesečno zmanjšanje za manjkajočo starost do praga A **v istem letu**. Pri razliki 60 mesecev je zmanjšanje po skupinah let 18 %, 15 %, 12 %, 9 % in 6 %. Malus je trajno sorazmerno zmanjšanje odmerjene pokojnine. Računski ekvivalent 63,50 % × 0,82 je 52,07 % osnove. Število mesecev malusa je število polnih mesecev manjkajoče starosti, povečano za en mesec, kadar po koledarskem računu ostane vsaj en dan. Pri celem številu mesecev dodatka ni. Prikažemo eno vrednost trajnega zmanjšanja. P09 ima 58 mesecev in 16 dni primanjkljaja, torej 59 mesecev × 0,30 % = 17,70 %. [ZPIZ-2, 38. in 117. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

### Dokup in pokojninska osnova

Za novi dokup po 136. členu velja največ tri leta. Dejanski scenarij uporablja priznani in plačani dokup od potrjenega začetka učinka. Hipotetični dokup prikažemo le kot ločen, pogojen scenarij. Če je doba že v izhodiščnem stanju, jo štejemo enkrat. Ohranjamo zakonske zgodovinske izjeme. Pred 2035 lahko pomaga doseči 15 ZD pri poti A ali 40 PD pri predčasni. Od 2035 lahko pomaga doseči 40 PD pri starostni poti B. Novi dokup sam ne ustvari obvezne vključitve za bonus. Doba vpliva na redno odmerno lestvico, osnova za dokup se pri pokojninski osnovi izključi po 30/9. Pri zaščitenem starem postopku uporabimo presojo 159.–160. člena. Izračun stroška dokupa po 151. členu je funkcija poznejšega modula. [ZPIZ-2, 30/9, 136. in 151. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

Za osnovo v prvi izdaji prikažemo obračunsko obdobje po letu uveljavitve pravice in pripadajoče pravilo izločanja najmanj ugodnih let. Pojasnilo navede pogoje za ustrezna leta, izključitev osnov iz leta uveljavitve in uradno valorizacijo. Pri dejansko upoštevanih 28–30, 31–33, 34–36, 37–39 oziroma 40 letih se izloči 1, 2, 3, 4 oziroma 5 najmanj ugodnih let. R17 pri 34 letih zato ohrani 31 let. Najnižja in najvišja osnova ter zagotovljena pokojnina so različni instituti z lastnimi pogoji. Brez podlage za znesek rezultat ostane pri odmernem odstotku in razlagi. [ZPIZ-2, 30.–36. in 39. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

## 4. Izplačilo 40 % starostne pokojnine

Prvo izplačilo po 39.a/1 preverimo ločeno od ugodnejšega vrednotenja in od delne pokojnine po 40. členu. Za osnovni scenarij so potrebni polna obvezna vključitev, izpolnjeni pogoji za starostno pokojnino in vložena zahteva. Izplačilo se lahko začne na prvi dan, ko so izpolnjeni zakonski pogoji, vendar najprej prvi naslednji dan po vložitvi zahteve. Pri prvi uveljavitvi izplačila 40 % je otroka ali vojaški rok mogoče upoštevati za znižanje starostne meje. Odmernih točk za ti okoliščini pri 40 % ne prištejemo. Zabeležimo že potrjeno znižanje, datum, od katerega je bila pravica priznana, ter uporabljeni namen. Računanje znižanja sodi v samostojno funkcionalnost.

Pri izplačevanju 40 % velja skupna omejitev treh let nadaljnje polne vključitve. Ob nadaljevanju polne vključitve ZPIZ po uradni dolžnosti preide na 20 % iz iste podlage z uskladitvami. Nova lestvica in pozneje dopolnjena PD sami po sebi ne povzročita ponovne odmere tekočega dela. Za polno pravico se leto, doba in dopustni dodatki ocenijo ločeno. Ponovni vstop v zavarovanje po že priznani polni pokojnini se obravnava v ločeni funkcionalnosti po 39.a/2. Pri skupni omejitvi upoštevamo potrjeno že porabljeno obdobje 40 % po 39.a/3. V tej izdaji se prikazuje upravičenost, obdobje in odmerna podlaga, kolikor je potrjena. [ZPIZ-2, 39/11, 39.a in 40. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)

**Zakonska izjema ob ponovni vključitvi.** Pri uživalcu pokojnine, priznane po zakonih, veljavnih do uveljavitve ZPIZ-2O, ki se ponovno vključi v obvezno zavarovanje, se po 161/4 ZPIZ-2O ne priznata nova dodatna odmerna odstotka za otroke po 37/14 ali za vojaški rok po 37/15. Primer se vodi v veji ponovne vključitve. Pravilo o spremembi namena pri prvi poznejši polni pokojnini po predhodnem izplačilu 40 % ostaja ločeno. [ZPIZ-2O, 161/4](https://pisrs.si/Pis.web/pregledPredpisa?sop=2025-01-3161)

## 5. Potrjeni popravki testov in merila prikaza

| Primer | Datum in vloga v scenariju | Starost ali doba na dan uveljavitve | Odmera |
| --- | --- | --- | --- |
| D11 · prvi datum | 10. 12. 2033 | 61 let 6 mesecev, 41 let 6 mesecev PDBD | 68,50 + 4,50 = **73,00 %** |
| D11 · poznejša uveljavitev | 10. 3. 2034 | 61 let 9 mesecev, 41 let 9 mesecev PD ob nadaljnji polni vključitvi | 69,25 + 4,50 = **73,75 %** |
| D12 · prvi datum | 10. 11. 2034 | 61 let 9 mesecev, 41 let 9 mesecev PDBD | 69,25 + 4,50 = **73,75 %** |
| D12 · poznejša uveljavitev | 10. 2. 2035 | 62 let in 42 let PD ob nadaljnji polni vključitvi | 70,00 + 6,00 = **76,00 %** |

**Mejni test D12.** Obvezno zavarovanje traja neprekinjeno od 10. 2. 1993. Priznana doba je 40 let PDBD na začetku 10. 2. 2033. Pri scenariju poznejše uveljavitve 10. 2. 2035 je zadnji zavarovani dan 9. 2. 2035. Kontrolne preseke računamo na začetku navedenega dne. Za kontrolni dan po uveljavitvi preverimo še hipotetično nadaljevanje zavarovanja.

| Kontrolni dan | Dopolnjeni bloki | Pričakovano |
| --- | --- | --- |
| 10. 8. 2034 | 3 | Začne se četrti blok. |
| 31. 12. 2034 | 3 | Četrti blok še teče. |
| 1. 1. 2035 | 3 | Četrti blok teče naprej ob spremembi vrste dobe za nadaljnje vrednotenje. |
| 9. 2. 2035 | 3 | Četrti blok še ni dopolnjen. |
| 10. 2. 2035 | 4 | 6,00 odstotnih točk bonusa, redna odmera za preostalih 40 let PD je 70,00 %, skupaj 76,00 %. |
| 11. 2. 2035 | 4 | Ob hipotetičnem nadaljevanju peti blok še ni dopolnjen. |

Pri poznejši polni uveljavitvi prvi datum izpolnitve pogojev ostane 10. 11. 2034.

| Primer | Potrjeni vhod | Pričakovani izid |
| --- | --- | --- |
| O02 | Zadnji dan obveznega zavarovanja 8. 7. 2026, uveljavitev 9. 7. 2026 | Bonusno polletje še ni dopolnjeno. Odmera **63,50 %**. |
| O03 | Zadnji zavarovani dan 9. 7. 2026, uveljavitev 10. 7. 2026 | Dosežen je en polni bonusni blok. Odmera 63,50 + 1,50 = **65,00 %**. |
| P09 | Na dan predčasne uveljavitve v letu 2027 manjka 58 mesecev in 16 dni do starosti A tega leta | **59 × 0,30 % = 17,70 %** trajnega zmanjšanja. |
| O09, O10, O12, O18 | Potrjeni bonus v vrstnem redu 9,00, 3,00, 9,00 in 9,00 točke | Uporabimo vhodne točke brez preračuna zgodovinskih obdobij. Rezultati posameznih primerov so v matriki testov. |

O19 ostane kontrola dveh že potrjenih blokov. O13 ostane kontrola skupne omejitve treh let.

Za vsak prikaz navedemo vrsto pravice, datum pogojev, referenčni dan prikaza, preostala leta, mesece in dneve, uporabljene dobe, leto odmere, stopnjo in pravno različico. Načrtovani datum, predpostavke, hipotetični dokup, izključena posebnost in pravna negotovost imajo vidne oznake. Prikaz razloči manjkajoči dokaz od znanega nedoseganja praga. Pri spremembi vnosov se stari rezultat umakne. [Pregled primerov in dodatne regresijske kontrole](PREGLED_SPECIFIKACIJ_ZPIZ-2O.md#pregled-vsakega-primera)

## Vprašanja za potrditev

Usmeritve V1–V14 so uporabljene. Spodnja podprimera ne zadržujeta izvedbe potrjenega obsega. Pri njiju modul uporabi navedeno obravnavo do strokovne potrditve.

| Podprimer | Kaj še potrditi | Ravnanje do potrditve |
| --- | --- | --- |
| Kompleksna zgodovina s prekinitvami (V2) | Kateri posamezni odseki so kvalificirani in ali se lahko konkretni nepotrjeni nepolni blok po prekinitvi združi z naslednjim? | Nesporna doba in porabljeni del treh let se ohranita. Odmero, ki je odvisna od spornega odseka, označimo za strokovni pregled. Za potrjene zgodovinske prehode veljajo zapisane stopnje in pravila prenosa. |
| Pravni dan dopolnitve starosti pri rojstvu 29. 2. (V6) | Kateri dan v neprestopnem letu velja za izpolnitev starostnega pogoja, kadar izbira dneva spremeni prvi možni datum upokojitve? | Tehnični premik je določen. Natančni osebni datum v tem primeru zahteva pravno potrditev. |

Presečni dan konkretnega izpisa, neprikazana razvrstitev dobe in dokazilo o priznanem dokupu so manjkajoči vhodni podatki, ki jih dopolnimo za posamezni primer. Izračun po predhodnih predpisih, znižanje starostne meje, ponovni vstop po polni upokojitvi in denarni izračuni imajo samostojen obseg.
