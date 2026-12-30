import assert from 'node:assert/strict'
import test from 'node:test'
import { assessRate, calculatePension, createPensionEngine, DEFAULT_CATALOG } from '../src/index.js'
import { base, buy, claim, comp, d, input, kid, oldStart, run } from './helpers.js'

const valuationInput = { date: '2026-06-10', kind: 'old-age', pd: d(40), bonus: { months: 0, pointsBps: 0 } }
const withheld = result => {
  assert.ok(['review', 'missing-data'].includes(result.status), JSON.stringify(result))
  assert.equal(result.date, undefined)
  assert.equal(result.grossBps, undefined)
}

test('L1 / D12: potrjeni presek ne prekine četrtega bloka na prehodu v 2035', () => {
  const common = {
    birthDate: '1973-02-10', asOf: '2035-02-10', through: '2035-02-11',
    snapshot: base('1993-02-10'), periods: [comp('1993-02-10', '2035-02-10')],
    award: claim('2035-02-10', '2035-02-09'),
  }
  const bonus = { confirmed: { through: '2035-01-01', months: 18, pointsBps: 450 } }
  for (const output of [run(common), run({ ...common, bonus })]) {
    assert.equal(output.starost.date, '2034-11-10')
    assert.equal(output.right.date, '2035-02-10')
    assert.deepEqual(output.serviceAtReference.pd, d(42))
    assert.equal(output.accrual.months, 24)
    assert.equal(output.rate.regularBps, 7000)
    assert.equal(output.rate.bonusBps, 600)
    assert.equal(output.rate.grossBps, 7600)
  }
  const first = run({ ...common, asOf: '2034-11-10', periods: [comp('1993-02-10', '2034-11-10')],
    award: claim('2034-11-10', '2034-11-09') })
  assert.equal(first.starost.date, first.right.date)
  assert.equal(first.rate.grossBps, 7375)

  const withLaterCutoff = run({ ...common, periods: [comp('1993-02-10', '2034-11-10')],
    award: claim('2034-11-10', '2034-11-09'), bonus })
  assert.equal(withLaterCutoff.right.date, '2034-11-10')
  assert.equal(withLaterCutoff.rate.grossBps, 7375)
  assert.equal(withLaterCutoff.trace[withLaterCutoff.accrual.traceId].detail.laterConfirmedThrough, '2035-01-01')
})

test('L1 / T12: potrjeni ničelni presek ohrani neprekinjeni ostanek iz 2019', () => {
  const date = '2019-11-01'
  const bonus = { oldEligibilityDate: date, eligible161_3: true }
  const common = {
    birthDate: '1959-11-01', asOf: '2020-05-01', snapshot: oldStart(date),
    periods: [comp(date, '2020-05-01')], transition: { confirmedFirstDate: date },
  }
  for (const options of [bonus, { ...bonus, confirmed: { through: '2020-01-01', months: 0, pointsBps: 0 } }]) {
    const { accrual } = run({ ...common, bonus: options })
    assert.equal(accrual.months, 6)
    assert.equal(accrual.pointsBps, 150)
  }
  const { accrual } = run({ ...common, bonus: { oldEligibilityDate: date,
    confirmed: { through: '2020-01-01', months: 0, pointsBps: 0 } } })
  withheld(accrual)
})

test('L2: nedatirani mejnik 40 PDBD pri preseku 10. 1. 2026 ne določi B2', () => {
  const date = '2026-01-10'
  const common = { birthDate: '1967-07-01', asOf: '2026-07-10',
    periods: [comp(date, '2026-07-10')], snapshot: base(date, d(40)) }
  const uncertain = run(common)
  withheld(uncertain.accrual)
  assert.equal(uncertain.accrual.pointsBps, undefined)
  assert.equal(uncertain.starost.date, '2027-07-01')
  const old = run({ ...common, snapshot: base(date, d(40), d(40), d(40), {
    pd40: '2025-12-31', pdbd40: '2025-12-31',
  }), bonus: { oldEligibilityDate: '2027-07-01' } })
  assert.equal(old.accrual.pointsBps, 0)
  const modern = run({ ...common, snapshot: oldStart(date) })
  assert.equal(modern.accrual.pointsBps, 150)
  const provenOnlyByPD = run({ ...common, snapshot: base(date, d(40), d(40), d(40), { pd40: date }) })
  assert.equal(provenOnlyByPD.accrual.pointsBps, 150)
})

test('L3: poznejši predčasni kandidat ob višji letni meji ne prehiti že dokazljive starostne poti', () => {
  const result = run({ birthDate: '1962-12-31', asOf: '2028-01-01',
    snapshot: base('2026-12-31', d(38), d(38), d(38), { zd15: '2003-12-31' }),
    periods: [comp('2026-12-31', '2027-12-31')], purchases: [buy('one', '2028-01-01', d(1))] })
  assert.equal(result.starost.date, '2027-12-31')
  assert.equal(result.early.status, 'not-eligible')
  assert.equal(result.early.date, undefined)
})

test('L4: varstvo po 160/1 brez natančnega starega datuma zadrži osebni rezultat', () => {
  const common = { birthDate: '1960-12-20', asOf: '2026-07-01',
    transition: { conditionsMetBy2025: true },
    snapshot: base('2025-12-01', d(25), d(25), d(25), { zd15: '2001-12-01' }) }
  const protectedResult = run(common)
  assert.deepEqual(protectedResult.transition.provisions, ['160/1'])
  withheld(protectedResult.starost)
  const standard = run({ ...common, scope: 'standard-scenario' })
  assert.equal(standard.starost.status, 'scenario')
  assert.equal(standard.starost.date, '2026-01-01')
})

test('L5: ponovna vključitev zadrži redno odmero tudi ob izrecnem modernem zahtevku', () => {
  const result = run({ birthDate: '1960-01-01', asOf: '2026-07-01',
    transition: { confirmedFirstDate: '2025-01-01' }, snapshot: oldStart('2026-01-01'),
    periods: [comp('2026-01-01', '2026-07-01')], part: { reentryAfterFullPension: true, previousLaw: true },
    award: claim('2026-07-01', '2026-06-30', 'old-age', { regime: 'modern' }),
    allowances: { children: [kid('one')], military: { months: 9, eligible: true } } })
  for (const field of ['part', 'right', 'payment', 'rate']) {
    assert.equal(result[field].status, 'outside-scope')
    assert.equal(result[field].reason, 'reentry-after-full-pension')
  }
  assert.equal(result.part.childBps, 0)
  assert.equal(result.part.militaryBps, 0)
  assert.equal(result.rate.grossBps, undefined)
})

test('L6: nov dokup z učinkom v starem režimu zahteva razjasnitev vloge', () => {
  const result = calculatePension(input({ birthDate: '1967-06-10', asOf: '2027-06-10',
    snapshot: base('2025-12-01', d(36, 11)),
    purchases: [buy('new', '2025-12-30', d(3, 1), { requestDate: '2026-01-10' })] }))
  assert.equal(result.status, 'invalid-input')
  assert.equal(result.issues[0].code, 'purchase-regime-unconfirmed')
  assert.equal(result.early, undefined)
})

test('P2-05: le izkazana povezava dokupa z zaščitenim postopkom omogoči uporabo starega režima', () => {
  const requestDate = '2025-12-20'
  const common = { birthDate: '1967-06-10', asOf: '2027-06-10', snapshot: base('2025-12-01', d(36, 11)) }
  const purchase = buy('purchase', '2026-01-10', d(3, 1), { requestDate })
  const transition = { proceedingStarted: requestDate }
  const unlinked = calculatePension(input({ ...common, transition, purchases: [purchase] }))
  assert.equal(unlinked.issues[0].code, 'purchase-limit')
  const linked = run({ ...common, transition, purchases: [{ ...purchase, confirmedProceedingStarted: requestDate }] })
  assert.deepEqual(linked.transition.provisions, ['159/1'])
  assert.deepEqual(linked.serviceAtReference.pd, d(40))

  const byDecision = { purchase: { requestDate, decisionDate: '2026-01-05', establishesEligibility: true } }
  const other = buy('other', '2026-01-10', d(0, 1), { requestDate })
  const incompleteDecision = calculatePension(input({ ...common, transition: byDecision, purchases: [purchase] }))
  assert.equal(incompleteDecision.issues[0].code, 'purchase-limit')
  const ambiguous = calculatePension(input({ ...common, transition: byDecision, purchases: [purchase, other] }))
  assert.equal(ambiguous.issues[0].code, 'purchase-limit')
  const explicit = run({ ...common, transition: { purchase: { ...byDecision.purchase, purchaseId: purchase.id } },
    purchases: [purchase, other] })
  assert.deepEqual(explicit.transition.provisions, ['160/3'])
  assert.deepEqual(explicit.serviceAtReference.pd, d(40, 1))
})

test('TV1: potrjena 40 PDBD pred potrjenimi 40 PD je protisloven vhod', () => {
  const result = calculatePension(input({ birthDate: '1966-06-10', asOf: '2027-06-10', through: '2032-01-01',
    snapshot: base('2027-06-10', d(40), d(40), d(40), { pdbd40: '2026-06-10', pd40: '2027-06-10' }) }))
  assert.equal(result.status, 'invalid-input')
  assert.equal(result.issues[0].code, 'inconsistent-threshold-dates')
  assert.equal(result.starost, undefined)
})

test('TV2: katalog zavrne odmero, katere pravilo se začne po veljavni letni vrstici', () => {
  for (const id of ['regular', 'service', 'bonusOld']) {
    const copy = structuredClone(DEFAULT_CATALOG)
    copy.version = 'revizijski-test-2030-' + id
    copy.rules[id].effectiveFrom = '2030-01-01'
    assert.throws(() => createPensionEngine(copy), { message: 'invalid-rule-catalog-window: ' + id })
  }
})

test('TV3: odsek, ki zahteva strokovni pregled, je zunaj priznane dobe', () => {
  const common = { birthDate: '1967-01-01', snapshot: base('2026-01-01', d(39)),
    periods: [ { ...comp('2026-01-01', '2027-01-01'), kind: 'classified',
      credit: { zd: true, pd: true, pdbd: true }, fullTime: true, compulsory: true, requiredReview: true } ] }
  for (const asOf of ['2026-01-01', '2026-07-01', '2027-01-01']) {
    const result = run({ ...common, asOf })
    for (const type of ['zd', 'pd', 'pdbd']) assert.deepEqual(result.serviceAtReference[type], d(39))
    assert.equal(result.starost.status, 'review')
    assert.equal(result.thresholds.pdbd40, null)
  }
  assert.equal(run({ ...common, asOf: '2027-01-01' }).serviceAtReference.recognizedOnly, true)
})

test('TV4: 37/13 v sled prepiše izključno leta, mesece in dneve', () => {
  const result = assessRate({ ...valuationInput, remainder37_13: {
    before: { ...d(0, 4), note: 'IZMISLJEN-PODATEK-IZ-OBRAZCA' }, after: d(0, 2),
  } })
  assert.equal(result.grossBps, 6350)
  const { detail } = result.trace.find(step => step.rule.id === 'remainder')
  assert.deepEqual(detail.before, d(0, 4))
  assert.deepEqual(detail.after, d(0, 2))
  assert.equal(detail.combinedMonths, 6)
  assert.doesNotMatch(JSON.stringify(result), /IZMISLJEN-PODATEK-IZ-OBRAZCA/)
})

test('TV5: javna odmera ne uporabi sklicev iz vhoda', () => {
  for (const traceId of [42, 0]) {
    const result = assessRate({ ...valuationInput, bonus: { ...valuationInput.bonus, traceId } })
    assert.equal(result.grossBps, 6350)
    assert.deepEqual(result, assessRate(valuationInput))
    const { sources } = result.trace[result.traceId].detail
    assert.ok(sources.every(id => result.trace[id]?.id === id))
    assert.ok(sources.some(id => result.trace[id].rule.id === 'bonus'))
  }
})

test('TV6: vsebina kataloga ima enolično, prenosljivo identiteto', async () => {
  const changed = structuredClone(DEFAULT_CATALOG)
  changed.annual[0].base = 3000
  assert.throws(() => createPensionEngine(changed), /conflicting-rule-catalog-version/)

  const original = { ...DEFAULT_CATALOG, version: 'revizija-vsebina' }
  changed.version = original.version
  const first = createPensionEngine(original).assessRate(valuationInput)
  assert.throws(() => createPensionEngine(changed), /conflicting-rule-catalog-version/)
  const separate = await import('../src/index.js?catalog-revision')
  assert.throws(() => separate.createPensionEngine(changed, { expectedCatalogContent: first.versions.catalogContent }),
    /rule-catalog-content-mismatch/)
  const second = separate.createPensionEngine(changed).assessRate(valuationInput)
  assert.equal(first.grossBps, 6350)
  assert.equal(second.grossBps, 6400)
  assert.equal(first.versions.catalog, second.versions.catalog)
  assert.notEqual(first.versions.catalogContent, second.versions.catalogContent)
  const reordered = Object.fromEntries(Object.entries(original).reverse())
  assert.equal(createPensionEngine(reordered).assessRate(valuationInput).versions.catalogContent,
    first.versions.catalogContent)
})

test('TV7: razdrobljena evidenca ohrani izide in strošek indeksiranja raste linearno', () => {
  const day = offset => new Date(Date.UTC(2026, 0, offset + 1)).toISOString().slice(0, 10)
  const common = { birthDate: '1970-04-10', asOf: '2027-03-01', through: '2040-01-01', snapshot: base('2026-01-01') }
  const parse = Date.parse
  for (const count of [25, 50, 100, 200]) {
    const periods = Array.from({ length: count }, (_, i) => comp(day(2 * i), day(2 * i + 1)))
    let calls = 0
    let result
    try {
      Date.parse = date => { calls += 1; return parse(date) }
      result = run({ ...common, periods })
    } finally {
      Date.parse = parse
    }
    assert.equal(result.starost.status, 'not-eligible')
    assert.deepEqual(result.serviceAtReference.zd, d(0, Math.floor(count / 30), count % 30))
    assert.ok(calls <= 6 * count + 30, JSON.stringify({ count, calls }))
  }
})
