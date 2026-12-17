# AI Pension Studio – predaja projekta

**Trenutna naloga je dokumentacijska.** Uporabnik je izrecno odložil razvoj računskega modula. Do novega naročila ne spreminjaj kode, ne začni implementacije in ne objavljaj aplikacije kot javne spletne strani. Z uporabnikom komuniciraj v slovenščini.

## Kje začeti

Repozitorij je [tonedobrina-sketch/ai-pension-studio](https://github.com/tonedobrina-sketch/ai-pension-studio). Ob predaji sta lokalna veja `work` in oddaljena `main` kazali na `fb991e6`. V delovni mapi je šest pozneje dopolnjenih dokumentov. Te dopolnitve in ta predaja še niso vključene v navedeni commit. Svež klon te različice zato vsebuje starejši načrt, kjer so osebni izračuni še opisani kot poznejša možnost.

Najprej preveri `git status -sb`, `git log -1 --oneline` in `git diff`. Ohrani lokalne spremembe. Preberi [navodila za agente](AGENTS.md), [zasnovo in odgovornosti](CONCEPT.md), [merila sprejema](FEATURES.md), [arhitekturo](ARCHITECTURE.md), [uporabniške poti](UI_UX.md) in [varstvo podatkov](SECURITY.md).

## Kaj deluje

[Prototip](web/index.html) je samostojna slovenska stran s tremi temami o vrstah dobe. Leti 2025 in 2026 prikazujeta izmišljene primere, 2024 pa manjkajočo vsebino. Letnice ne označujejo veljavnosti zakonov. Uporabnik lahko odpre vnaprej pripravljeno poenostavitev, izbere vprašanja za ZPIZ in jih kopira. Osvežitev izbriše izbor. Povezavi vodita na začetni strani ZPIZ in PISRS.

Prototip še nima strokovno potrjenega kataloga pravil, osebnega izračuna, strežniškega API-ja ali povezave z modelom AI. Učnih primerov ne uporabljaj kot pravni vir ali pričakovani rezultat testa izračuna.

## Lokalni zagon in preverjanje

Iz korena projekta zaženi `python -m http.server 3000 --bind 127.0.0.1 --directory web`. V brskalniku na istem računalniku odpri `http://127.0.0.1:3000/`. Strežnik morda po ponovnem zagonu okolja ne bo več deloval.

V drugem terminalu iz korena zaženi `python test_demo.py`. [Test](test_demo.py) zahteva Python 3, paket Playwright in ukaz `chromium` na poti PATH. Pri prejšnjem preverjanju je izpisal `OK`. Preverja teme, poenostavitve, izbor in kopiranje vprašanj, ročno kopiranje, ponastavitev, manjkajoč primer, število povezav in širino strani na štirih velikostih zaslona. Pravna pravilnost, dostopnost po WCAG 2.2 AA in zasebnost prihodnjih integracij ostajajo ločena preverjanja.

## Potrjeni obseg prve uporabne izdaje

- **Uporabniki in rezultat.** Posamezniki pred upokojitvijo želijo informativni najzgodnejši datum starostne upokojitve ter preostala leta, mesece in dni od prikazanega dneva izračuna. Prikaži predpostavke, odločilne pogoje, različico pravil, vire in pot do ZPIZ. O pravicah odloča pristojni organ. Znesek pokojnine, uvoz dokumentov in trajni profili so zunaj obsega.
- **Pravila.** Datum določa izključno lokalni programski modul po strokovno potrjenih zakonskih pravilih. Pri enakih vhodih in različici pravil mora vrniti enak izid. Upoštevaj že sprejete prihodnje spremembe od začetka njihove uporabe in prehodne določbe. Nesprejete predloge izključi.
- **Posebne okoliščine.** Obravnavaj otroke, vojaški rok, delo pred 18. letom, delo v tujini in druge relevantne okoliščine, tudi v kombinacijah. Če podatki manjkajo, si nasprotujejo ali pravila primera ne pokrivajo, umakni tudi prejšnji rezultat. Brez datuma, približka ali odštevanja pojasni omejitev in predlagaj dopolnitev ali vprašanje za ZPIZ.
- **Zasebnost.** Ročni vnosi in izidi ostanejo v pomnilniku brskalnika brez trajne hrambe. Prepreči razkritje prek omrežnih zahtev, oznak izbranih pravil, dnevnikov, analitike in naslovov URL. Za razvoj in teste uporabljaj izmišljene podatke.
- **AI.** Model sproti poenostavlja pregledane javne razlage. Brskalnik jih lokalno poveže z izračunom. Model ne prejme osebnih vnosov ali izida, ne izbira pravil in ne določa datuma. Ob izpadu ali izmišljenem datumu v odgovoru ohrani izračun in pregledano osnovno pojasnilo.

## Predlagani naslednji korak brez programiranja

Pripravi specifikacijo pravil za pregled, če uporabnik naroči nadaljevanje. Nosilec projekta je prevzel spremljanje zakonodaje in potrjevanje vsebin. Potrjen obseg izdelka še ne pomeni potrditve katerekoli formule.

1. Pri [PISRS](https://pisrs.si/) in [ZPIZ](https://www.zpiz.si/) preveri besedila za ustrezna obdobja. Za vsako pravilo zabeleži neposredni vir, člen, različico, obdobje uporabe, prehodne določbe, potrebne vnose, izjeme, datum pregleda in stanje strokovne potrditve.
2. Z nosilcem projekta razjasni še nepokrite kombinacije okoliščin, ravnanje ob že doseženem datumu ter način štetja preostalega časa ob koncu meseca in v prestopnem letu. Ponudnik AI in gostovanje še nista izbrana.
3. Pripravi neodvisno preverjene pričakovane izide za dan pred spremembo, na dan spremembe in dan po njej. Vključi tudi nepodprte primere, izpad AI in preverjanje, da osebni podatki ne zapustijo brskalnika.
