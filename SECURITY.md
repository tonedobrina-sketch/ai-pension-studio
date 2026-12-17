# Predlog varnostnih zahtev

Dokument določa cilje za [predlagano arhitekturo](ARCHITECTURE.md). Izvedbo ukrepov in pravno skladnost bo treba preveriti pred uporabo z dejanskimi uporabniki.

## Trenutna demonstracija

Prototip omogoča izbiro pripravljenih vprašanj brez vnosa osebnih podatkov. Osvežitev strani izprazni izbor. Kopirano besedilo lahko ostane v sistemskem odložišču. Povezavi na ZPIZ in PISRS odpreta zunanji strani. Za prikaz primerov aplikacija ne potrebuje zunanjih storitev.

## Zasebnost in meje obdelave

- Za izbiro teme ne zbiramo imen, EMŠO, dokazil, podatkov o plači ali zdravstvenem stanju. Izbire uporabnika ne povezujemo s trajnim profilom.
- Ponudniku AI pošljemo samo pregledano javno besedilo in vnaprej določeno navodilo. Izločimo uporabniške identifikatorje, naslove IP obiskovalcev in podatke o seji.
- V dnevnikih aplikacije hranimo le tehnične podatke, potrebne za odpravljanje napak. Pred objavo preverimo tudi dnevnike gostovanja, dostop do njih in roke brisanja.
- Pred uvedbo osebnih scenarijev dokumentiramo namen, pravno podlago, prejemnike, čas hrambe, uveljavljanje pravic in potrebo po oceni učinka po GDPR.

## Grožnje in preverjanja pred izdajo

| Tveganje | Ukrep in preizkus |
| --- | --- |
| Razkritje ključa ponudnika | Ključe hranimo v strežniški shrambi skrivnosti. Pregledamo datoteke odjemalca, omrežne odzive in dnevnike. |
| Zlonamerna vsebina | Strežnik sprejme le znane oznake in dovoljena polja. Odgovor modela izrišemo kot besedilo. Preverimo, da se vdelani HTML ne izvede in da model ne more dodati povezav. |
| Zavajajoča razlaga | Preizkusimo izmišljeno sklicevanje in izpuščeno izjemo. Ob ugotovljenem odstopanju umaknemo prizadeto poenostavitev do strokovnega pregleda. |
| Zloraba storitve | Omejimo pogostost in trajanje klicev AI. Z zaporednimi zahtevami preverimo, da osnovna vsebina ostane dosegljiva. |

## Preizkus zasebnosti osebnega izračuna

V prvi izdaji uporabimo ročni vnos brez trajne hrambe. Prepoved prenosa na strežnik zajema tudi izpeljane podatke, rezultat, naslove URL, analitiko, dnevnike in poročila o napakah.

1. Z izmišljenimi podatki izvedi uspešen in neuspešen izračun. Preglej omrežne zahteve med vnosom, izračunom in odpiranjem razlage AI.
2. Za isto javno temo in obdobje ponovi zahtevo z drugimi osebnimi podatki. Preveri, da se zaradi osebnih podatkov ne spremenijo vsebina, število ali zaporedje zahtev. Tudi oznake zahtevanih pravil lahko razkrijejo osebne okoliščine.
3. Preveri piškotke, shrambo brskalnika in predpomnilnike. Po osvežitvi ne sme biti mogoče obnoviti vnosov ali izida iz aplikacije.

## Prijava in odziv

Pred javno objavo določimo zasebni kanal za prijave in odgovorno osebo. V javne prijave ne vključujemo osebnih podatkov, ključev ali dejanskih pokojninskih izpisov.

Ob incidentu omejimo prizadeto funkcijo, zavarujemo nujne dokaze in po potrebi zamenjamo razkrite ključe. Odgovorna oseba oceni obseg, vpliv na posameznike in obveznosti obveščanja. Pred ponovnim vklopom ponovimo preizkus, ki je razkril napako.
