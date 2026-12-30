# Računsko jedro AI Pension Studio

Samostojni paket ES za lokalno uporabo v brskalniku in izvajanje v Node.js. Različica jedra je **1.0.1**, podatkovna pogodba **1.0**, priloženi katalog pa **si-zpiz2o-1.0.0**. Uporabniška vmesnika javne brezplačne in profesionalne aplikacije uvozita isti vstopni modul in izbereta isti katalog za primerljive izide. [Potrjena strokovna specifikacija](../../PREDLOG_USKLAJENE_SPECIFIKACIJE_ZPIZ-2O.md) · [Arhitektura](../../ARCHITECTURE.md)

## Zagon in uvoz

Iz korena repozitorija zaženi `npm test --prefix packages/pension-engine`. Paket za izvajanje in preizkus v Node.js ne potrebuje dodatnih knjižnic. Preizkušen je v Node.js 24.22.3. Za ločeni brskalniški preizkus iz korena uporabi `python packages/pension-engine/test/browser_smoke.py`. Ta zahteva Playwright in `chromium` na poti PATH ter preveri enak izid in sled v Node.js in Chromiu brez povezave. V brskalniku uvozi `src/index.js` kot modul ES ali ga vključi v izgradnjo odjemalca. [Vstopni modul](src/index.js)

```js
import { calculatePension, DEFAULT_CATALOG } from './packages/pension-engine/src/index.js'

const zero = { years: 0, months: 0, days: 0 }
const result = calculatePension({
  contractVersion: '1.0',
  rulesVersion: DEFAULT_CATALOG.version,
  birthDate: '1966-06-10',
  asOf: '2026-06-10',
  through: '2027-01-01',
  mode: 'confirmed',
  scope: 'personal',
  specialConditions: 'none',
  snapshot: { date: '1986-06-10', zd: zero, pd: zero, pdbd: zero },
  periods: [
    { from: '1986-06-10', until: '2026-06-10', kind: 'compulsory', evidence: 'confirmed' },
  ],
  award: {
    kind: 'old-age',
    date: '2026-06-10',
    endedInsurance: true,
    lastInsuredDay: '2026-06-09',
  },
})

// result.starost.date = '2026-06-10'
// result.rate.grossBps = 6350, kar pomeni 63,50 %.
```

## Vhodna pogodba

Vsi datumi so koledarski v zapisu `YYYY-MM-DD`. Doba je objekt z leti, meseci (0–11) in dnevi (0–29). Polja, ki določajo, ali je nekaj potrjeno ali zgolj scenarij, so del vhoda. Primeri v tej dokumentaciji in v testih so izmišljeni.

| Polje | Oblika in pomen |
| --- | --- |
| `birthDate`, `asOf`, `through` | Datum rojstva, referenčni dan rezultata in zadnji dan presoje. `through` je vključen. |
| `rulesVersion`, `contractVersion` | Izrecna različica kataloga. Različica pogodbe je izbirna, kadar odjemalec uporablja vstopni modul različice 1.0. |
| `mode`, `scope`, `specialConditions` | `confirmed` ali `hypothetical`. Osebna presoja `personal` ali izrecno zahtevani `standard-scenario`. Okoliščine so `none` ali `unresolved`. Nenavedene okoliščine zahtevajo dopolnitev. |
| `snapshot` | Potrjene `zd`, `pd` in `pdbd` ob začetku dneva `date`. Izbirni `thresholdDates` vsebuje potrjeni datum `zd15`, `pd40` ali `pdbd40`. Podatek o že doseženem pragu brez znanega dneva ima oznako `exact: false`. Potrjeni `pd40` mora biti na isti dan kot `pdbd40` ali prej. |
| `periods` | Neprekrivajoči se odseki z dejanskim začetkom `from` vključno in koncem `until` izključno. Standardni `compulsory` pomeni polno obvezno vključitev, `voluntary` navadno prostovoljno zavarovanje, `classified` potrjeno nestandardno razvrstitev z `credit` za tri dobe in izrecnima oznakama `compulsory` ter `fullTime`, `unclassified` pa nerazvrščen odsek. `evidence` označi `confirmed` oziroma `hypothetical`. Potrjeni neprekinjeni odsek lahko seže čez presečni dan. V tem primeru mora izpis že vključevati dobo pred presekom. Če je podatek o neprekinjenosti še za strokovni pregled, uporabi `requiredReview: true` na odseku od preseka dalje. |
| `purchases` | `id` je lokalna oznaka za zaznavo dvojnikov. `effectiveDate` je potrjeni dan učinka, `duration` priznani obseg. `evidence` je `confirmed`, `hypothetical` ali `pending`. Za potrjeno dobo navedi `paid: true`. `includedInSnapshot` prepreči ponovno štetje. `historicalPDBD` označi potrjeno zgodovinsko razvrstitev. `requestDate` je datum vloge za ta dokup. `confirmedProceedingStarted` za konkreten dokup zabeleži dokumentirano povezavo z zaščitenim postopkom po 159/1. |
| `transition` | Potrjeni `proceedingStarted`, `confirmedFirstDate` ali `conditionsMetBy2025` in po potrebi `purchase` z datumi vloge, odločbe ter potrjenim učinkom na pogoje. Za uporabo izjeme pri konkretnem dokupu `transition.purchase.purchaseId` poveže odločbo po 160/3 s pravim dokupom, tudi ob enakih datumih vlog. Zaščitena stara odmera je ločena funkcionalnost. |
| `bonus` | `oldEligibilityDate` je dokazljiv začetek starega vrednotenja, `eligible161_3` potrjena podlaga za prehod iz 2019. `confirmed` vsebuje že ovrednotene `months`, `pointsBps` in presečni dan `through`. Za nadaljnji izračun po preseku jedro potrebuje dovolj dokazljivo časovnico, da ohrani še neovrednoteni ostanek. `unresolvedHistory` zahteva strokovni pregled. `confirmedInterruptedAccrual` se uporabi, kadar je metoda za konkretno zgodovinsko prekinitev strokovno potrjena. |
| `award` | Vrsta `old-age` ali `early`, datum `date`, potrjena prekinitev `endedInsurance` in `lastInsuredDay`. Za začetek izplačila dodaj `requestDate` in po potrebi `confirmedPaymentDate` ali izrecni scenarij brez retroaktivnega zahtevka `noRetroactiveClaim`. Izbirni `regime: 'modern'` loči izrecno presojo po novi ureditvi. |
| `allowances` | `children` je seznam lokalnih oznak z `eligible`, `military` pa podatek o dopolnjenih mesecih služenja in upravičenosti. Že uporabljeni namen je `previous.purpose` z datumom `previous.recognizedFrom`. Odločilni datum je začetek priznane pravice. Izrecni `eligible: null` zadrži dokončno odmero. |
| `part` | `requestDate` in po potrebi potrjeni datum upravičenosti `confirmedEligibilityDate`. Za že priznano izplačevanje navedi `establishedFrom`, `establishedBasisBps` in po potrebi potrjene `priorPaidMonths`. `reentryAfterFullPension` usmeri obravnavo v ločeno funkcionalnost. Oznaka `previousLaw` v tej veji zabeleži učinek 161/4 ZPIZ-2O. |

Kadar je zavarovanje ali dokup hipotetičen, ju posreduj kot takšna. Če pred ločenim začetkom ugodnejšega vrednotenja obstaja priznani neovrednoteni ostanek po 37/13, je že del skupne PD. Z izbirnim `remainder37_13` in poljema `before` ter `after` je mogoče razložiti njegovo razvrstitev v sledi odmere.

## Izhod in razširitve

Primarni rezultat je `starost`. `early`, `right`, `payment`, `transition`, `rate`, `accrual` in `part` so ločene presoje. Posamezno polje ima status, po potrebi razlog in sklic `traceId` na zapis v `trace`. `review`, `missing-data`, `outside-scope` in `not-eligible` imajo različne pomene. Če manjka natančen zgodnejši mejnik, lahko `eligibleBy` poda dokazljivi datum, do katerega so bili pogoji izpolnjeni. V tem primeru ostane `date` nepodan. Pri pravno odločilnem rojstvu 29. februarja se tehnični kandidat izpiše ločeno.

`grossBps` je odmerni odstotek v stotinkah odstotne točke pred malusom. `effectiveBps` vrne števec in imenovalec, zato lahko odjemalec izbere predpisano prikazno zaokrožitev brez izgube računske natančnosti. `part.sharePercent` je delež 40 ali 20 odstotkov. Denarni znesek iz teh polj še ni določen.

`assessRate` izračuna odmero iz potrjene PD in potrjenih bonusnih blokov za podporne preračune. Presoja upravičenosti je v `calculatePension`. `describeAssessmentWindow` prikaže obračunsko obdobje in, ob potrjenem številu uporabnih let, izločitve. Ne izračuna pokojninske osnove.

Za poznejši strokovno potrjeni katalog ustvari novo različico. Jedro preveri veljavnost pravil za obdobja letnih lestvic in zavrne ponovno registracijo iste oznake z drugačno vsebino v istem izvajalnem okolju. Med okolji primerjaj par `versions.catalog` in `versions.catalogContent`. Drugo polje je deterministični zapis razlik glede na navedeno izhodiščno različico. Pri nalaganju potrjenega prihodnjega kataloga lahko oba odjemalca preverita pričakovano vsebino z `createPensionEngine(catalog, { expectedCatalogContent })`. Odjemalca hranita sled lokalno in je ne vključujeta v zahteve AI. [Katalog pravil](src/rules.js) · [Poročilo o popravkih](../../POROCILO_POPRAVKOV_RACUNSKEGA_JEDRA.md)
