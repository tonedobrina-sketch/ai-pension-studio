# Predlog uporabniške izkušnje

Vmesnik naj uporabnika v slovenščini vodi od vprašanja do preverljive razlage in priprave na posvet. [Obseg funkcij](FEATURES.md) določa, kaj je vključeno v prvo izdajo.

## Pot skozi aplikacijo

1. **Izbira teme.** Naslov »Kaj želite izvedeti o upokojitvi?« naj spremljajo konkretne izbire, na primer »Kako se razlikujejo vrste dobe?«. Pri izbiri obdobja pojasnimo, za kateri čas bo veljala razlaga.
2. **Razlaga.** Najprej pokažemo kratek odgovor, nato primer, pomembne izjeme in vir. Ob viru izpišemo veljavnost in datum pregleda. Gumb »Pojasni preprosteje« odpre dodatno besedilo z oznako »Razlaga z umetno inteligenco«. Izvirnik ostane dosegljiv.
3. **Priprava na posvet.** Pod naslovom »Kaj naj vprašam ZPIZ?« ponudimo konkretno vprašanje, denimo »Katera obdobja na mojem izpisu se štejejo v pokojninsko dobo brez dokupa?«. Po kopiranju prikažemo potrditev. Če kopiranje ne uspe, omogočimo ročno izbiro besedila.

## Odzivi vmesnika

| Stanje | Sporočilo in naslednji korak |
| --- | --- |
| Čakanje na poenostavitev | »Pripravljamo krajšo razlago.« Osnovno besedilo ostane vidno. |
| Izpad storitve AI | »Krajša razlaga trenutno ni na voljo.« Ponudimo ponovni poskus. |
| Manjkajoč ali sporen vir | »Za izbrano obdobje nimamo potrjene razlage.« Ponudimo izbiro drugega obdobja in povezavo do ZPIZ. |

## Dostopnost

Cilj je WCAG 2.2 AA. Celotno pot preverimo s tipkovnico in bralnikom zaslona. Fokus mora biti viden, spremembe stanja napovedane, opozorila razumljiva tudi brez barv. Pri 200-odstotni povečavi preverimo berljivost in dostop do vseh dejanj. Datume izpisujemo v obliki »1. 1. 2026«.
