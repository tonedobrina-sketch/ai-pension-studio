# Funkcije in merila sprejema

## Delujoča demonstracija

Tri teme vsebujejo izmišljene primere za leti 2025 in 2026 ter vnaprej pripravljene poenostavitve. Leto 2024 ponazarja manjkajočo vsebino. Izbor vprašanj je vezan na temo in se ob osvežitvi strani izbriše. Povezavi vodita na začetni strani uradnih portalov. Neposredni viri za posamezne razlage, strokovna potrditev in osebni izračuni še manjkajo.

Naslednja merila veljajo za prvo izdajo iz [zasnove](CONCEPT.md).

## 1. Preverjena vsebina

Začnemo s pojmi, povezanimi s starostno pokojnino. Strokovni pregled naj zajame razlike med zavarovalno dobo, pokojninsko dobo in pokojninsko dobo brez dokupa.

| Funkcija | Merilo sprejema |
| --- | --- |
| Izbira pojma | Uporabnik pri vsakem pojmu dobi kratko razlago in primer uporabe. |
| Preverjanje vira | Povezava vodi do ustreznega uradnega besedila. Vidna sta obdobje veljavnosti in datum zadnjega pregleda. |
| Priprava na posvet | Uporabnik lahko kopira vprašanja za ZPIZ brez registracije ali vnosa osebnih podatkov. |

## 2. Sprotne poenostavitve z AI

»Pojasni preprosteje« ob zahtevi uporabi AI za poenostavitev pregledane javne razlage. Vnaprej pripravljena besedila zadoščajo le za demonstracijo. Uporabnik izbira med pripravljenimi temami in vprašanji. Izbira teme deluje neodvisno od osebnega izračuna.

Pred izdajo preverimo naslednje primere.

- Pri poenostavitvi ostanejo pogoji, izjeme in povezava do vira enaki kot v pregledani razlagi.
- Če vir za izbrano obdobje manjka ali si vira nasprotujeta, aplikacija pokaže pot do strokovnega preverjanja.
- Ob nedosegljivosti modela ostanejo pregledana razlaga, vir in vprašanja za posvet dostopni.
- Pri vprašanju zunaj podprtih primerov aplikacija pojasni omejitev in ponudi vprašanje za ZPIZ.

## 3. Najzgodnejši datum starostne upokojitve

Uporabnik ročno vnese podatke v brskalnik. Prva izdaja prikaže najzgodnejši možni datum starostne upokojitve in preostali čas v letih, mesecih in dnevih. Izračun zneska pokojnine, uvoz dokumentov in trajni profil so zunaj dogovorjenega obsega.

Pri določanju datuma upoštevamo tudi že sprejete zakonske spremembe s prihodnjim začetkom uporabe. Za posamezno obdobje uporabimo strokovno potrjena pravila, ki se takrat uporabljajo, vključno s prehodnimi določbami. Nesprejete predloge izključimo.

V obseg sodijo otroci, služenje vojaškega roka, delo pred 18. letom, delo v tujini in druge relevantne okoliščine. Njihov vpliv preverimo posamično in v kombinaciji. Če za katero od pomembnih okoliščin ali njihovo kombinacijo ni potrjenega pravila, samodejni izračun ustavimo. Okoliščine ne smemo prezreti in izračunati datuma po splošnih pravilih.

Pred izvedbo za vsak podprti primer zabeležimo potrebne vhodne podatke, njihovo obliko, pravne vire, časovno veljavnost pravil in strokovno preverjene testne primere. Preverimo [varstvo podatkov](SECURITY.md).

- Pri popolnih podatkih in potrjenih pravilih rezultat vključuje uporabljene predpostavke, različico pravil, povezave do virov in opozorilo o informativni naravi ocene.
- Če podatek manjka, je protisloven ali primer ni podprt, aplikacija opiše razlog in ponudi naslednji korak brez ugibanja rezultata. Manjkajoče vrednosti ne sme nadomestiti z ničlo.
- Pri spremembi pravil preverimo izid dan pred začetkom uporabe, na dan začetka in dan pozneje. Pričakovane izide potrdimo neodvisno od računskega modula.
- Pri istih vhodih in pravilih preverimo enak rezultat brez AI, ob izpadu AI in ob odgovoru AI z izmišljenim datumom. Tak odgovor zavržemo in ohranimo osnovno pojasnilo.
- Pri nepopolnem vnosu ali nepotrjeni različici pravil preverimo, da se ne prikažejo datum, časovni razpon ali prejšnji rezultat.
