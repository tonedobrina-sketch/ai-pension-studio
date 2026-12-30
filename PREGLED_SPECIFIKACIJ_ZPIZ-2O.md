# Primerjava specifikacij in pregled 67 primerov

Pregledani sta strokovna priloga *AI_Pension_Studio_ZPIZ-2O_strokovna_specifikacija.md*, različica 1.0 z dne 28. 12. 2026, in obstoječa lokalna specifikacija standardnega primera. Priloga je strokovno izhodišče za razširjene funkcije. Za člene sem uporabil tudi priloženi neuradni čistopis ZPIZ-2 št. 27 in besedilo novele ZPIZ-2O. Dopisi, prejšnja različica zakona in druga gradiva P2–P9 iz priloge so navedeni kot projektni viri. Ta pregled njihove samostojne verifikacije ne potrjuje. [Obstoječa specifikacija](SPEC_STAROSTNA_UPOKOJITEV.md) · [Predlog usklajene specifikacije](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md)

## Razlike in učinek na uskladitev

Stolpec »Uskladitev« upošteva naknadne strokovne usmeritve V1–V14 in poznejšo dopolnitev o zgodovinskih stopnjah, koledarju in spremembi namena. Ocena testov spodaj velja za usklajena pričakovanja. Kjer se je izvirnik spremenil, je popravek izrecno naveden.

| Področje | Primerjava | Uskladitev |
| --- | --- | --- |
| Namen in obseg | Obstoječi dokument obravnava najzgodnejši starostni datum. Priloga doda predčasno, malus, odmerni odstotek, primerjavo scenarijev, zgodovinske veje in 40 % izplačilo. | Širši obseg prve izdaje je potrjen v tem pogovoru. Izračun denarnih zneskov in donosnosti dokupa ostaja ločen. |
| Posebnosti | Obstoječi dokument onemogoči izračun ob nepodprti relevantni okoliščini. Priloga §1.2 in R15 na zahtevo dopuščata prikaz splošne poti brez učinka posebnosti. | V tej fazi računamo standardne primere brez znižanja. Na izrecno zahtevo je mogoč ločen, jasno označen standardni scenarij. Presoja znižanja in kombinacij dobi samostojno specifikacijo. |
| Zasebnost in AI | Obstoječi dokument dovoljuje AI samo pregledano javno besedilo. Priloga §15/7 dopušča besedilo »brez posebne odobritve«, §1 pa govori o pojasnjevanju rezultata. | Ohrani lokalno obdelavo. Brskalnik lokalno poveže javna pojasnila z rezultatom. Podatki, izidi in iz njih izbrane oznake pravil ostanejo v brskalniku. |
| Podatki | Priloga §3–4 natančneje opredeli tri dobe, vir, stanje na začetku ali koncu dne, priznanje in vključitev dokupa, zgodovino bonusov in namen za posameznega otroka. Obstoječi dokument posebej zahteva referenčni dan prikaza in lokalno obdelavo. | Ohranimo oba referenčna datuma in ločimo dejstva od scenarija. Agregat ne dokaže datuma doseženega praga. Osebi se lahko potrdi le pravo podmnožico izidov, če ostali podatki manjkajo. |
| Štetje dobe | Priloga loči koledarsko starost, normalizacijo dob in projekcijo polnega zavarovanja. | Velja tehnično pravilo zadnjega veljavnega dne ciljnega meseca, vedno od izvirnega datuma. Za priznano dobo velja 135. člen z 30 dnevi na mesec in 12 meseci na leto. Pravna preveritev ostane pri rojstvu 29. 2., kadar dan dopolnitve starosti vpliva na prvi datum upokojitve. |
| 27. člen | Starostnih pragov 15 ZD in 40 PDBD se specifikaciji ujemata. Obstoječi dokument pušča možnost 62 + 40 PD pred 2035 odprto, priloga §5.1 jo izključi. | Strokovni lastnik je potrdil projektno razlago iz priloge. Od 2035 je v poti B 40 PD, do 2034 pa 40 PDBD in letni prag. |
| Predčasna in trajni malus | Manjkata v obstoječem dokumentu. Priloga §5 in §10 dodata 29. člen, letne stopnje iz 38. člena in izključitev predčasne ob starostni pravici. | Štejemo vsak začeti mesec manjkajoče starosti. P09 je usklajen na 59 mesecev in 17,70 %. |
| Časovni dogodki in zgodovinske pravice | Obe besedili ločita starost in dobo od pravice in izplačila. Priloga §5.2 zadnja dva poimenuje v enem polju. Dodaja prehod po 159. in 160. členu. | Najzgodnejši dan izpolnitve pogojev je primarni rezultat. Uveljavitev in izplačevanje sta ločeni polji. Prva izdaja prepozna 159. in 160. člen. Stari izračun je samostojna funkcionalnost. |
| Lestvice odmere | Priloga §7 doda odmero za 15 ZD, redna leta PD, zakonske šestmesečne stopnje in odmero za 40 PD po letu uveljavitve. Navadna odmera nima kapice pri 43 letih. | Zaščiteno staro odmero vodimo ločeno. Zakon določa tudi nekatere polletne zneske, ki se razlikujejo od natančne polovice letne stopnje. |
| Ugodnejše vrednotenje B1, B2, B3 | Priloga §8 razlikuje 40 PDBD do konca 2025, 40 PDBD v letih 2026–2034 in 40 PD od 2035. | Ohranimo B1, vključno z O11. Pri upravičencih po 161/3 ZPIZ-2O veljata 1,00 točka na tri mesece do konca 2019 in 1,50 točke na šest mesecev od 2020. Pri neprekinjeni vključitvi prenesemo nevrednoteni ustrezni del po prehodnem pravilu. Skupna meja treh let se ob spremembah ohrani. O09, O10, O12 in O18 ohranijo potrjene točke. Ločena presoja ostane pri kompleksni zgodovini s prekinitvami, kjer metoda še ni potrjena. |
| Otroci in vojaški rok | Priloga §9 doda odmerne dodatke pri potrjeni upravičenosti, ohranitev namena in izjemo 37/18 za otroka. | Pri prvi pravici, priznani od 1. 1. 2026, velja isti namen. Pri pravici, priznani od dne do vključno 31. 12. 2025, je sprememba namena dopustna. Za otroka izjemo določa 37/18, za vojaški rok velja potrjena strokovna razlaga projekta. Presek določa datum, od katerega je pravica priznana. |
| Izplačilo 40 % | Priloga §8.3, §9.3 in R02/R07–R09 dodajo zahtevo, polno vključitev, tri leta, prehod na 20 % in zaščito pred ponovno odmero. | Pri prvih 40 % je možno znižanje starosti zaradi otroka ali vojaškega roka. Ti okoliščini pri 40 % ne prineseta višje odmere. Pri ponovni vključitvi po že priznani starostni pokojnini obravnavamo ločeno vejo, pri pokojnini po predhodnih predpisih pa tudi izključitev obeh dodatkov po 161/4 ZPIZ-2O. |
| Dokup in prostovoljno | Priloga §4 in §10 dodata mejo treh let, zgodovinske izjeme, učinek na vrste dobe, izključitev osnov in vlogo ZRSZ. | Priznani in plačani dokup ločimo od hipotetičnega in ga ne podvajamo. Pri posebnih dobah uporabimo potrjeno razvrstitev iz dokumentacije ZPIZ. |
| Pokojninska osnova | Priloga §11 določi nominalno obdobje, pogoje za ustrezna leta in pravilo izločitve. | Prikažemo obračunsko obdobje po letu uveljavitve ter ustrezno pravilo izločanja. Dejanski izračuni pokojninske osnove, bruto in neto pokojnine ter stroška dokupa sodijo v poznejši modul. |
| Prikaz in sled | Priloga §12 dodaja preseke vseh treh dob, razlog za zavrnitev kandidata in primerjalno časovnico. Obstoječi dokument zahteva izrecen preostali čas v letih, mesecih in dnevih od prikazanega dne ter umik zastarelega rezultata. | Ohranimo oboje. Celotne časovnice z vsako vrsto datuma ali odmero ne objavimo kot končnega izida, če je odvisna od pravno odprtega vprašanja. |
| Viri in pokritost | Obstoječi dokument ima PDF-je, navedbe strani in vzorce A/B. Priloga jih razširi z dopisi, 67 primeri in dodatnimi pravnimi členi. | Pregled zajema notranjo skladnost in priložena zakonska besedila. Manjkajo uradna pojasnila ZPIZ, uporabljeno predhodno besedilo in izvorne evidence za zgodovinske primere. |

## Ugotovitve s pravnimi posledicami

- **Tri ločene meje.** Dopolnitev 40 let PDBD, izpolnitev starosti in dobe ter datum dejanske uveljavitve niso en dogodek. Zlasti B1 ni že sam po sebi varstvo po 160. členu. Pri poznejši uveljavitvi se leto lestvice določi za konkretno pravico, z ločeno obravnavo zaščitenega režima. [ZPIZ-2O, 159.–160. člen](https://pisrs.si/Pis.web/pregledPredpisa?sop=2025-01-3161)
- **Bonus in redna odmera.** Besedilo 37/13 govori o neovrednotenem ostanku do izpolnitve pogojev in prenosu k dobi po koncu ugodnejšega vrednotenja. Iz tega še ne sledi splošna formula, da se vsak nepopolni ali prekinjeni bonusni odsek brez izjeme prenese v redno odmero. O19 preverja dva že potrjena polletna bloka. D12 preverja neprekinjeni prehod čez 1. 1. 2035. T11 preverja tri leta z mešanima stopnjama in 10,00 točkami, T12 pa prenos nevrednotenega dela čez 1. 1. 2020 po 161/3 ZPIZ-2O. [ZPIZ-2, 37/2, 12–13](https://pisrs.si/pregledPredpisa?id=ZAKO6280)
- **Dokup.** Pri novem dokupu razlikujemo datum zahteve, odločbe, plačila in ugotovljeni začetek učinka. Prvi zahtevek po novem in stari zahtevek z naknadno odločbo sta ločeni veji. Priloga šteje 24,35 % za prispevno stopnjo, vendar 151/4 napoti na veljavni predpis o prispevkih. Sam člen te stopnje številčno ne določa. [ZPIZ-2, 7/22, 30/9, 136. in 151. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)
- **Malus.** Leto dejanske uveljavitve določi starost A in stopnjo. Pri P09 je koledarska razlika 58 mesecev in 16 dni. Po potrjenem pravilu se šteje vsak začeti mesec. 59 × 0,30 % pomeni 17,70 % trajnega zmanjšanja. [ZPIZ-2, 38. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280)
- **40 % in 20 %.** Ločeni so polna pokojnina, delna pokojnina ter izplačilo dela pokojnine. 39.a/1 zajema tudi navedeno zgodovinsko podlago po 391/1 in 394. členu. 39.a/2–3 določa še ponovno polno vključitev in skupno omejitev obdobja, ki ju osnovna veja iz priloge ne obravnava. R02/R07 uveljavljata projektni popravek o nič dodatka za otroke in vojaški rok ob prvih 40 %. Pri otroku, ki je bil po novi ureditvi uporabljen za znižanje starosti pri 40 %, je potrjen tudi zaklep namena za poznejšo polno pravico. Pri prvem izplačilu 40 % iz leta 2025 je po strokovni razlagi možna sprememba namena vojaškega roka pri prvi poznejši starostni pokojnini. Že upokojenega zavarovanca s pokojnino po predhodnih predpisih ob ponovni vključitvi usmerimo v ločeno vejo po 161/4 ZPIZ-2O. [ZPIZ-2, 37/14–18, 39.a in 40. člen](https://pisrs.si/pregledPredpisa?id=ZAKO6280) · [ZPIZ-2O, 161/4](https://pisrs.si/Pis.web/pregledPredpisa?sop=2025-01-3161)

## Pregled vsakega primera

**S** pomeni skladen po izrecnih ali skupnih predpostavkah priloge. **D** pomeni, da test potrebuje dopolnitev vhodov ali pričakovanj. **V** pomeni odprto pravno vprašanje ali robno konvencijo. **N** označuje konkretno neskladje v izvirniku. Izrecno potrjen popravek je ob oznaki N že zapisan kot novo pričakovanje. Pregled je dokumentacijski, preverjene pa so tudi koledarske in decimalne kontrolne vrednosti. Oznake O01–O20 označujejo teste. Odprta vprašanja O1–O10 v prilogi so druga skupina oznak.

| ID | Ocena | Ugotovitev |
| --- | --- | --- |
| D01 | S | Obletnica začetka in 60. rojstni dan 10. 6. 2026 se ujemata. 63,50 % pri uveljavitvi v letu 2026. |
| D02 | S | 10. 6. 2027 sta dosežena oba praga. 63,50 % pri uveljavitvi v letu 2027. |
| D03 | S | 10. 8. 2028 in tri mesece nad 40 leti. Polletni bonus še ni dosežen. 64,75 %. |
| D04 | S | 10. 1. 2028 sta hkrati dosežena 40 PDBD in 60 let 3 mesece. |
| D05 | S | Doba je znana od januarja, starost je dosežena 20. 2. 2028. |
| D06 | S | Obe meji 20. 12. 2028. |
| D07 | D | 20. 4. 2029 se ujema. Za 40 let 6 mesecev in 67,00 % mora test izrecno potrditi neprekinjeno priznano polno zavarovanje po 20. 10. 2028 in leto odmere. |
| D08 | D | 10. 2. 2027 in 36,30 % se ujemata, če je 20 ZD dokazljivih do tega dne. Dodaj presečni dan, datum zahteve pa le, če testira izplačevanje po 111/2. |
| D09 | D | 10. 5. 2029 in 30,00 % ob potrjenih 15 ZD že pred presekom. Dodaj dan evidence ter razloči pogoj od začetka izplačevanja. |
| D10 | S | 15 PD ne nadomesti 15 ZD. Posebna doba zahteva razvrstitev. |
| D11 | N | 61 let in 6 mesecev doseže **10. 12. 2033**, ko je 40 PDBD že doseženih. Ob uveljavitvi takrat 41 let 6 mesecev in 68,50 + 4,50 = **73,00 %**. Strokovni lastnik je potrdil ločitev od poznejšega scenarija 10. 3. 2034, kjer je 73,75 %. |
| D12 | N | 61 let in 9 mesecev doseže **10. 11. 2034** ob že dopolnjenih 40 PDBD. Ob uveljavitvi takrat 41 let 9 mesecev in 69,25 + 4,50 = **73,75 %**. Strokovno potrjena ločitev datumov. Pri poznejši uveljavitvi 10. 2. 2035 je potrjenih 42 let PD in **76,00 %**. Neprekinjeno kvalificirano obdobje teče čez 1. 1. 2035, četrti blok se dopolni 10. 2. 2035. |
| D13 | S | Na 1. 1. 2035 je star 61 let 4 mesece in 22 dni. Pot B 10. 8. 2035. Zgodovinski izpis je potreben za natančno odmero. |
| D14 | S | 15. 6. 2026 je prvi pogoj. Ločeni upokojitveni scenarij 1. 1. 2028 in 69,25 % sta skladna ob navedeni vlogi in zadnjem zavarovanem dnevu. |
| D15 | D | 15. 6. 2025 je potrjeni zgodovinski vhod. Za test 160/1 je treba navesti, da zahteva do 31. 12. 2025 še ni bila vložena. Če je bil postopek že začet, se označi 159/1. Rezultat je prepoznana veja, brez stare odmere v tej izdaji. |
| D16 | S | Predpostavka mirovanja dobe in nadaljnjih šest mesecev vodi do 10. 4. 2029, pri starosti 60 let 7 mesecev. |
| D17 | S | Pogoji starosti in dobe so izpolnjeni. Brez vloge se 40 % ne začne, polna pravica se presoja ločeno. |
| D18 | S | Neposreden koledarski odmik 60 let in 3 mesece od 29. 2. 1968 da veljavni datum 29. 5. 2028. T06 preverja tehnično konvencijo pri manjkajočem dnevu, T13 pa opozorilo ob vplivu na pravni starostni mejnik. |
| P01 | S | 10. 6. 2027, 18 % in ekvivalent 52,07 %. Čakanje do 10. 12. 2033 je ločen scenarij, skladen s potrjeno razlago 27/3. |
| P02 | S | 10. 9. 2028, 15 %, 55,0375 % oziroma za prikaz 55,04 %. |
| P03 | S | 10. 8. 2031, 12 %, 67,00 × 0,88 = 58,96 %. |
| P04 | S | 10. 6. 2035, 62 + 40 PD, 70,00 %. Priznani dokup ni samostojen razlog za malus. |
| P05 | S | Pot A z dopolnjenimi 15 ZD 10. 8. 2026, 29,50 % in brez malusa. |
| P06 | S | 40 PD, 38 PDBD. Predčasna z 18 % in brez bonusa po 37/12 ob navedenih podatkih. |
| P07 | S | Priznana in plačana zgodovinska doba pred 2013 je izrecni vhod, zato 40 PDBD in 63,50 %. |
| P08 | S | 37 mesecev presega 36 pri novem dokupu. Varstvo stare vloge je ločen scenarij R16. |
| P09 | S | Uveljavitev 25. 7. 2027. Do referenčne starosti 65 let na 10. 6. 2032 manjka 58 mesecev in 16 dni. Štejemo 59 začetih mesecev, zato **59 × 0,30 % = 17,70 %** trajnega zmanjšanja. |
| P10 | S | 10. 9. 2034 in 6 % pri predčasni. Čakanje omogoča 1. 1. 2035 pri 62 letih in 22 dneh. To ne pomeni pretvorbe že priznane pravice. |
| P11 | S | Poznejša stopnja sama ne spremeni že priznanih 15 %. |
| P12 | S | Ob istočasni upravičenosti ima starostna pravica prednost pred predčasno po 7/30. |
| O01 | S | Čisti odmerni test. 63,50 % pri 40 PD in 0 bonusnih mesecev. |
| O02 | N | Potrjeni popravek vhoda. Zadnji dan obveznega zavarovanja **8. 7. 2026**, uveljavitev **9. 7. 2026**. Šestmesečni prag še ni dosežen. Bonus 0, odmera **63,50 %**. |
| O03 | S | Zadnji dan zavarovanja **9. 7. 2026**, uveljavitev **10. 7. 2026**. Dosežen en polni blok. 63,50 + 1,50 = **65,00 %**. |
| O04 | S | Polletje je mogoče pridobiti pred zahtevano starostjo. Pri navedenih pogojih 40 % še ni mogoče. |
| O05 | S | Dva bloka, 66,50 %. |
| O06 | S | Štirje bloki in celotna redna lestvica 2028, 70,75 %. |
| O07 | S | Šest blokov in 74,50 %. |
| O08 | S | Po bonifikaciji preostalo polletje po redni lestvici 2029, 75,21 %. |
| O09 | S | Potrjeni bonus je 9,00 točk. Podani novi scenarij odmere pri 46 letih da **76,58 %**, z enim potrjeno upravičenim otrokom pri polni pravici **78,18 %**. |
| O10 | S | Potrjeni bonus kot vhod je 3,00 točke. 63,50 + 2 × 1,36 + 3,00 = **69,22 %**. |
| O11 | S | 40 PDBD do konca 2025 pomeni B1 tudi, ko oseba prvi starostni pogoj doseže v 2026. Pri danih podatkih 63,50 + 1,36 + 3,00 = **67,86 %**. |
| O12 | S | Uporabimo 9,00 potrjenih točk. 63,50 + 9,00 + 1,36 = **73,86 %**. |
| O13 | D | 80,60 % je skladno. Besedo »do« nadomesti z izrecnima podatkoma stanje na 1. 1. 2036 in zadnji dan zavarovanja 31. 12. 2035. |
| O14 | S | Čisti test. Po 2035 šteje 40 PD, nato kvalificirano polletje dejanske obvezne vključitve. 71,50 %. |
| O15 | S | 30 + 20 × 1,39 + 0,70 = 58,50 %. |
| O16 | S | 30 + 24 × 1,57 + 0,79 = 68,47 %. |
| O17 | S | 66,22 %. Navadna prostovoljna doba ne ustvarja bonusa. |
| O18 | S | Uporabimo 9,00 potrjenih točk. Pri 43 letih, 5 mesecih in 29 dneh **72,50 %**, pri dopolnjenih 43 letih in 6 mesecih **73,18 %**. |
| O19 | S | Dva vnaprej potrjena polletna bloka dajeta 73,00 %. Primer ne odloča o ostanku nepolnega bloka. |
| O20 | D | Uporabi enotno oznako D40PDBD namesto F40 in dodaj presečni dan. Agregat ne zadošča za prvo zgodovinsko upravičenost ali bonus. |
| R01 | S | Dva potrjena otroka, +3,20 in 66,70 % ob prvi ustrezni polni pravici. |
| R02 | S | Po projektnem popravku ostane odmerna podlaga 63,50 % in 40 % je delež od pokojnine. Test velja, če so pogoji 39.a/1 izrecno dani. |
| R03 | S | Za dva otroka, uporabljena za znižanje pri prvi uveljavitvi pravice od 1. 1. 2026, je poznejši odmerni dodatek za ista otroka **0**. Glej tudi T04 za prvo izplačilo 40 %. |
| R04 | S | Pri prvi pravici od 1. 1. 2026 namen hranimo po otroku. En otrok je uporabljen za znižanje, preostala dva sta potrjeno upravičena za odmero. Dodatek je **3,20** točke. |
| R05 | S | Za posameznega otroka je sprememba namena po 37/18 mogoča pri pravici, priznani od dne do vključno 31. 12. 2025. Ob potrjeni upravičenosti je dodatek **1,60** točke. Pozneje izdana odločba sama ne spremeni režima. Za vojaški rok glej T07. |
| R06 | S | Štiri navedene stopnje se ujemajo. Manjka kontrola tik pred in na petih mesecih. |
| R07 | S | Pri prvih 40 % brez dodatne odmere za 13 mesecev vojaškega roka. Ločen primer dejanske polne pravice bi imel 1,60 točke ob potrjeni upravičenosti. |
| R08 | D | Ob nespremenjeni polni vključitvi poznejša PD in nova lestvica ne spremenita 40 %. Po skupno treh letih prehod na 20 % z uskladitvami. Za kontrolo točnega dneva prehoda mora test navesti prvi dan izplačevanja in potrjeni potek vključitve. |
| R09 | S | Po zahtevi 20. 6. 2027 in že izpolnjenih pogojih je začetni dan 21. 6. |
| R10 | S | PDBD nad PD je v standardnem modelu neskladen vhod. |
| R11 | S | Pogovorni izraz ne daje razvrstitve ZD/PD/PDBD. |
| R12 | S | Že vključeni dokup se ne podvoji. |
| R13 | S | Nova odmera 2028 je 64,75 % in okno 26 let. Pri zaščitenem scenariju ni mešanja režimov. |
| R14 | D | 25 mesecev je lahko izrecna hipotetična predpostavka. Test mora preveriti oba izhoda, scenarij z domnevo zavarovanja in stanje brez priznanega obdobja. |
| R15 | S | Na izrecno zahtevo je dovoljen ločen, označen standardni scenarij brez znižanja. Iz njega se ne izpelje osebni najzgodnejši datum z vsemi ugodnostmi. |
| R16 | S | Če je zahteva za dokup vložena do 31. 12. 2025, z dokupom oseba doseže pogoj in je odločba izdana po 1. 1. 2026, označimo presojo 160/3. Če je bil že začet ustrezni postopek, označimo tudi 159/1, kadar je uporabljiv. Pri rezultatu ne uporabimo nove omejitve kot avtomatične zavrnitve stare vloge. |
| R17 | S | Leto uveljavitve 2033 pomeni nominalno obdobje **36 let**. Pri 34 dejansko ustreznih letih je izločitev **3**, preostanek **31**. Test preverja prikaz pravila, brez izračuna pokojninske osnove. |

## Dopolnilni testi za potrjene usmeritve

To so dokumentacijska pričakovanja za poznejšo izvedbo, ločena od 67 primerov v prilogi.

| ID | Vhod | Pričakovano |
| --- | --- | --- |
| T01 | Po dosegu praga je dopolnjenih 12 mesecev kvalificirane dobe, sledi 4-mesečna prekinitev in nato 24 mesecev kvalificirane dobe. Vsi bloki imajo potrjeno enotno stopnjo 1,50 točke. | Med prekinitvijo ostane 12 dopolnjenih mesecev in 3,00 točke. Po naslednjih 24 kvalificiranih mesecih je skupaj 36 mesecev in 9,00 točk. Nadaljnja doba ne začne novega triletnega obdobja. |
| T02 | Po potrjeni razvrstitvi iz 37/13 pred začetkom ugodnejšega vrednotenja ostanejo 4 nevrednoteni meseci pod šestmesečnim pragom. Po koncu ugodnejšega vrednotenja sta dopolnjena še 2 meseca redne PD. | Upošteva se skupaj 6 mesecev redne dobe. Uporabimo en polletni redni prirastek za leto uveljavitve in nobenega bonusa za istih 6 mesecev. |
| T03 | Kontrola malusa ob stopnji 0,30 % in primanjkljaju 58 mesecev točno, 58 mesecev in en dan ter 59 mesecev točno. | Zaporedoma **17,40 %**, **17,70 %** in **17,70 %**. P09 s 58 meseci in 16 dnevi da isto vrednost kot drugi in tretji primer. |
| T04 | Prvo izplačilo 40 % po novi ureditvi je priznano ob potrjenem znižanju starosti z uporabo enega otroka. Pozneje je prva polna starostna pokojnina. | Pri izplačilu 40 % za otroka ni višjega odmernega odstotka. Namen pri tem otroku ostane znižanje. Pri poznejši polni odmeri je dodatek za istega otroka **0**. |
| T05 | Za 40 % je zahteva vložena 8. 6. 2027, pogoji so izpolnjeni 10. 6. 2027 in polna vključitev neprekinjeno traja. | Začetek je **10. 6. 2027**, prvi dan, ko so pogoji izpolnjeni in je prvi naslednji dan po zahtevi že nastopil. Obratni vrstni red preverja R09. |
| T06 | Tehnični odmiki 29. 2. 2024 + eno leto, 31. 1. 2023 in 31. 1. 2024 + en mesec ter ista januarska datuma + dva meseca. | Zaporedoma **28. 2. 2025**, **28. 2. 2023**, **29. 2. 2024**, **31. 3. 2023** in **31. 3. 2024**. Pri obeh dvomesečnih odmikih je izhodišče 31. januar. |
| T07 | Izplačilo 40 % je priznano od 31. 12. 2025, odločba je izdana v januarju 2026. Pri pogojih za 40 % je za znižanje že uporabljenih 6 mesecev obveznega vojaškega roka. Leta 2026 oseba prvič uveljavlja pravico do starostne pokojnine. | Pri izplačilu 40 % je dodatek **0**. Učinkuje predhodni režim, ker je datum priznanja 31. 12. 2025. Pri prvi poznejši starostni pokojnini je sprememba namena po strokovni razlagi dovoljena, dodatek znaša **0,80** točke ob drugih izpolnjenih pogojih. |
| T08 | Ob priznani in plačani dokupljeni dobi je ta že vključena v stanju. Uporabnik doda še hipotetičen dokup. Pri ločenem tujem odseku ni razvrstitve ZPIZ. | Prvi dokup se upošteva samo enkrat, drugi le v označenem hipotetičnem scenariju. Tujega odseka se ne razvrsti samodejno v PDBD. |
| T09 | Datum izpolnitve pogojev, datum uveljavitve in datum začetka izplačila so različni. Pri zavarovancu velja standardni scenarij. | Prikažemo tri ločena polja. Naslovni rezultat je najzgodnejši datum izpolnitve pogojev. Poznejša uveljavitev ne prepiše prvega datuma. |
| T10 | Zaščiteni primer po 159. ali 160. členu zahteva odmero po predhodnih predpisih. | Prepoznamo ustrezno prehodno vejo in jo označimo za ločeno funkcionalnost. V izhodu ne združimo starega pogoja z novo odmero. |
| T11 | Upravičenec po 161/3 ima eno polno kvalificirano leto do 31. 12. 2019 in dve leti od 1. 1. 2020. Pozneje ostane obvezno zavarovan tudi po 1. 1. 2026. | Štirje trimesečni bloki × 1,00 in štirje polletni bloki × 1,50 dajo **10,00 odstotnih točk**. Po dopolnjenih 36 mesecih poznejše zavarovanje ali sprememba režima ne ustvarita novega ugodnejšega obdobja. |
| T12 | Upravičenec po 161/3 ima dva meseca nevrednotene kvalificirane PDBD v novembru in decembru 2019. Sledijo štirje meseci neprekinjene kvalificirane vključitve od januarja do aprila 2020. Skupna omejitev še ni porabljena. | Do 31. 12. 2019 ni dopolnjen trimesečni blok. Ob dopolnitvi štirih mesecev v 2020 sta oba prenesena meseca del prvega polletnega bloka po novi stopnji. Bonus je **1,50** točke po šestih kvalificiranih mesecih. Prenesena meseca se upoštevata enkrat. |
| T13 | Pri rojstvu 29. 2. tehnični kandidat za starostni mejnik pade na 28. 2. v neprestopnem letu. Pri izbiri 1. 3. bi se prvi možni datum spremenil. | Tehnično pravilo da 28. 2. Osebni prvi datum ostane nepotrjen in označen za pravno preveritev. |
| T14 | Izplačilo 40 % je prvič priznano od 1. 1. 2026. Uporabljeno je potrjeno znižanje zaradi otroka in vojaškega roka. Oseba ob poznejši prvi polni starostni pokojnini poskusi isti okoliščini uporabiti za višjo odmero. | Pri 40 % je dodatek za obe okoliščini **0**. Ob poznejši polni pokojnini ostane namen za obe okoliščini znižanje. Za isti okoliščini se dodatne točke ne priznajo. |
| T15 | Oseba je že uživalec polne pokojnine, priznane po zakonih, veljavnih do uveljavitve ZPIZ-2O, in se ponovno obvezno zavaruje. Ob presoji zahteva dodatka za otroka in vojaški rok. | Ločena veja ponovne vključitve. Po 161/4 ZPIZ-2O se ne priznata dodatka iz 37/14 in 37/15. |
| T16 | V zgodovinskem zavarovanju je prekinitev. Priznani kvalificirani bloki so znani, način obravnave spornega nedopolnjenega bloka okoli prekinitve pa še ni potrjen. | Znani bloki in porabljeni del treh let ostanejo. Med prekinitvijo doba ne teče. Če je končna odmera odvisna od spornega bloka, jo usmerimo v strokovni pregled. |

Zaključeni neprekinjeni prehod 2034/2035 preverjajo D12, O13 in O19. Robne datume dopolnitve četrtega bloka določa specifikacija. [Potrjeni popravki testov](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md#5-potrjeni-popravki-testov-in-merila-prikaza) · [Preostala vprašanja](PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md#vprašanja-za-potrditev)
