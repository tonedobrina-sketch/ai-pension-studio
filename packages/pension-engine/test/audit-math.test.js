import assert from 'node:assert/strict'
import test from 'node:test'
import {
  addCalendarMonths, assessRate, calculatePension, DEFAULT_CATALOG,
} from '../src/index.js'

const d = (years, months = 0, days = 0) => ({ years, months, days })
const snapshot = (date, zd, pd = zd, pdbd = pd, thresholdDates = {}) =>
  ({ date, zd, pd, pdbd, thresholdDates })
const insured = (from, until, kind = 'compulsory') => ({ from, until, kind, evidence: 'confirmed' })
const award = (date, lastInsuredDay, kind = 'old-age') =>
  ({ date, lastInsuredDay, kind, endedInsurance: true })

function calculate(input) {
  const result = calculatePension({
    rulesVersion: DEFAULT_CATALOG.version,
    mode: 'confirmed',
    scope: 'personal',
    specialConditions: 'none',
    through: '2040-01-01',
    transition: { conditionsMetBy2025: false },
    ...input,
  })
  assert.equal(result.status, 'evaluated', JSON.stringify(result.issues ?? []))
  return result
}

test('M01: odmera dan pred dopolnjenim koledarskim polletjem', () => {
  // Brez bonusa. Ob začetku 1. 8. 1986 se naslednje polletje dopolni 1. 2. 2027.
  const common = {
    birthDate: '1966-08-01',
    snapshot: snapshot('1986-08-01', d(0)),
  }
  function assess(date, last) {
    return calculate({
      ...common,
      asOf: date,
      periods: [
        insured('1986-08-01', '2026-08-01'),
        insured('2026-08-01', date, 'voluntary'),
      ],
      award: award(date, last),
    })
  }
  const before = assess('2027-01-31', '2027-01-30')
  const at = assess('2027-02-01', '2027-01-31')
  assert.equal(before.starost.date, '2026-08-01')
  assert.equal(at.rate.grossBps, 6418)
  assert.equal(before.rate.grossBps, 6350,
    '31. 1. ne sme doseči rednega polletnega prirastka pred 1. 2.')
})

test('M02: neznani zgodovinski datum praga ne izloči morebiti zgodnejše poti A', () => {
  const common = {
    birthDate: '1962-03-10',
    asOf: '2029-01-01',
  }
  const partial = calculate({
    ...common,
    snapshot: snapshot('2029-01-01', d(40), d(40), d(40), { pd40: '2028-05-01', pdbd40: '2028-05-01' }),
  })
  const resolved = calculate({
    ...common,
    snapshot: snapshot('2029-01-01', d(40), d(40), d(40),
      { zd15: '2003-05-01', pd40: '2028-05-01', pdbd40: '2028-05-01' }),
  })
  assert.equal(resolved.starost.date, '2027-03-10')
  assert.ok(['missing-data', 'review'].includes(partial.starost.status),
    'Na dan 10. 3. 2027 bi že lahko veljala pot A. Brez dokaza ni mogoče potrditi 1. 5. 2028. Dobljeno: ' +
      JSON.stringify(partial.starost))
  assert.equal(partial.starost.date, undefined)
})

test('M03: neprekinjen mešani bonus čez 1. 1. 2020 in koledarski prag brez krajšanja meseca', () => {
  const start = '2019-08-02'
  const calculateAt = asOf => calculate({
    birthDate: '1959-08-02', asOf,
    snapshot: snapshot(start, d(40), d(40), d(40), { pd40: start, pdbd40: start }),
    periods: [insured(start, asOf)],
    transition: { confirmedFirstDate: start, conditionsMetBy2025: true },
    bonus: { oldEligibilityDate: start, eligible161_3: true },
  })
  // Prvi trimesečni blok se dopolni 2. 11. 2019.
  // Novih šest neprekinjenih mesecev od tega dne je dopolnjenih 2. 5. 2020.
  const before = calculateAt('2020-05-01')
  const at = calculateAt('2020-05-02')
  assert.equal(at.accrual.pointsBps, 250)
  assert.equal(at.accrual.months, 9)
  assert.equal(before.accrual.pointsBps, 100,
    'Polletni prirastek se sme dodati šele po dopolnjenih šestih mesecih.')
  assert.equal(before.accrual.months, 3)
})

test('M04: koledarski odmik je zasidran v izvirnem dnevu', () => {
  assert.equal(addCalendarMonths('2096-02-29', 48), '2100-02-28')
  assert.equal(addCalendarMonths('2028-01-31', 1), '2028-02-29')
  assert.equal(addCalendarMonths('2028-01-31', 2), '2028-03-31')
  assert.equal(addCalendarMonths('2027-01-31', 2), '2027-03-31')
})

test('M05: samostojna redna odmera s potrjeno dobo ohrani uradni polletni prag', () => {
  const common = { date: '2030-01-15', kind: 'old-age', bonus: { months: 0, pointsBps: 0 } }
  assert.equal(assessRate({ ...common, pd: d(40, 5, 29) }).grossBps, 6625)
  assert.equal(assessRate({ ...common, pd: d(40, 6) }).grossBps, 6698)
  assert.equal(assessRate({ ...common, pd: d(41) }).grossBps, 6770)
})

test('M06: malus uporabi starost iz leta uveljavitve in natančno množenje', () => {
  const common = { birthDate: '1967-02-15', kind: 'early', pd: d(40), bonus: { months: 0, pointsBps: 0 } }
  // V letu 2028 je cilj 15. 5. 2032, ne 65 let in 9 mesecev ali starost iz leta 2032.
  const exact = assessRate({ ...common, date: '2028-05-15' })
  const partial = assessRate({ ...common, date: '2028-05-14' })
  assert.equal(exact.grossBps, 6475)
  assert.equal(exact.penalty.target, '2032-05-15')
  assert.equal(exact.penalty.months, 48)
  assert.equal(exact.penalty.bps, 1200)
  assert.deepEqual(exact.effectiveBps, { numerator: 56980000, denominator: 10000 })
  assert.equal(partial.penalty.months, 49)
  assert.equal(partial.penalty.bps, 1225)
  assert.deepEqual(partial.effectiveBps, { numerator: 56818125, denominator: 10000 })
})

test('M07: 15 let brez prekinitve se dopolni na obletnico tudi v 31-dnevnem mesecu', () => {
  const output = calculate({
    birthDate: '1962-07-15',
    asOf: '2027-07-31',
    snapshot: snapshot('2012-08-01', d(0)),
    periods: [insured('2012-08-01', '2027-08-02')],
  })
  assert.equal(output.thresholds.zd15.date, '2027-08-01')
  assert.equal(output.starost.date, '2027-08-01')
  assert.equal(output.starost.alreadyMet, false)
  assert.ok(output.serviceAtReference.zd.years < 15,
    'Na isti dan mora priznana doba ostati pod pragom, ki ga datum postavlja v jutri.')
})

test('M08: zgodovinske točke in kvalificirano trajanje imajo skupno računsko mejo', () => {
  const result = assessRate({
    date: '2027-06-10', kind: 'old-age', pd: d(40, 6),
    bonus: { months: 6, pointsBps: 1200 },
  })
  assert.ok(['invalid-input', 'review'].includes(result.status),
    'Šest mesecev lahko pri najvišji potrjeni stopnji prinese največ 2,00 o. t. Dobljeno: ' +
      JSON.stringify({ status: result.status, bonusBps: result.bonusBps, grossBps: result.grossBps }))
  assert.equal(result.grossBps, undefined)
})

test('M09: neznani datum 40 PDBD na preseku 2025/2026 ne določa režima bonusa', () => {
  const common = {
    birthDate: '1966-09-01',
    asOf: '2026-07-01',
    periods: [insured('2026-01-01', '2026-12-01')],
  }
  const partial = calculate({ ...common, snapshot: snapshot('2026-01-01', d(40)) })
  const resolvedOld = calculate({
    ...common,
    snapshot: snapshot('2026-01-01', d(40), d(40), d(40),
      { pd40: '2025-11-01', pdbd40: '2025-11-01' }),
    bonus: { oldEligibilityDate: '2026-09-01' },
  })
  const resolvedNew = calculate({
    ...common,
    snapshot: snapshot('2026-01-01', d(40), d(40), d(40),
      { pd40: '2026-01-01', pdbd40: '2026-01-01' }),
  })
  assert.equal(resolvedOld.accrual.pointsBps, 0)
  assert.equal(resolvedNew.accrual.pointsBps, 150)
  const withAward = {
    ...common,
    asOf: '2026-09-01',
    periods: [insured('2026-01-01', '2026-09-01')],
    award: award('2026-09-01', '2026-08-31'),
  }
  const oldRate = calculate({
    ...withAward,
    snapshot: snapshot('2026-01-01', d(40), d(40), d(40),
      { pd40: '2025-11-01', pdbd40: '2025-11-01' }),
    bonus: { oldEligibilityDate: '2026-09-01' },
  }).rate.grossBps
  const newRate = calculate({
    ...withAward,
    snapshot: snapshot('2026-01-01', d(40), d(40), d(40),
      { pd40: '2026-01-01', pdbd40: '2026-01-01' }),
  }).rate.grossBps
  const undeterminedRate = calculate({ ...withAward, snapshot: snapshot('2026-01-01', d(40)) }).rate
  assert.equal(oldRate, 6418)
  assert.equal(newRate, 6500)
  assert.ok(['missing-data', 'review'].includes(partial.accrual.status),
    'B1/B2 brez točnega datuma ali dokazljive meje nista razrešljivi. Dobljeno: ' +
    JSON.stringify({ accrual: partial.accrual, rate: undeterminedRate.grossBps }))
  assert.equal(partial.accrual.pointsBps, undefined)
  assert.ok(['missing-data', 'review'].includes(undeterminedRate.status))
  assert.equal(undeterminedRate.grossBps, undefined)
})

test('M10: konec letnega režima zahteva ponovni izračun praga v naslednjem letu', () => {
  const output = calculate({
    birthDate: '1967-12-31', asOf: '2028-01-01',
    snapshot: snapshot('2028-01-01', d(40), d(40), d(40),
      { zd15: '2003-01-01', pd40: '2028-01-01', pdbd40: '2028-01-01' }),
  })
  assert.equal(output.starost.date, '2028-03-31')
  assert.equal(output.early.status, 'not-eligible')
})

test('P1-01: potrjenih 40 let PD omeji najzgodnejši možni datum 40 let PDBD', () => {
  const result = calculate({ birthDate: '1967-02-01', asOf: '2033-09-03',
    snapshot: snapshot('2033-09-03', d(40), d(40), d(40), { zd15: '2008-09-01', pd40: '2033-09-01' }) })
  assert.equal(result.thresholds.pdbd40.earliest, '2033-09-01')
  assert.equal(result.starost.status, 'determined')
  assert.equal(result.starost.path, 'A')
  assert.equal(result.starost.date, '2033-08-01')
})

test('P1-05: dokazani začetek neprekinjenega obdobja ostane sidro ob vmesnem preseku', () => {
  const common = { birthDate: '1962-08-01', asOf: '2027-08-28',
    periods: [insured('2012-08-31', '2027-09-01')] }
  const full = calculate({ ...common, snapshot: snapshot('2012-08-31', d(0)) })
  const atSnapshot = calculate({ ...common, asOf: '2027-02-28', snapshot: snapshot('2027-02-28', d(14, 6)) })
  const withSnapshot = calculate({ ...common, snapshot: snapshot('2027-02-28', d(14, 6)) })
  assert.deepEqual(atSnapshot.serviceAtReference.zd, d(14, 6))
  for (const result of [full, withSnapshot]) {
    assert.equal(result.thresholds.zd15.date, '2027-08-31')
    assert.equal(result.starost.date, '2027-08-31')
    assert.equal(result.starost.alreadyMet, false)
  }
  assert.deepEqual(full.serviceAtReference.zd, withSnapshot.serviceAtReference.zd)
  assert.equal(withSnapshot.trace[withSnapshot.serviceAtReference.traceId].detail.continuousFrom, '2012-08-31')
})

test('P2-03: potrjeno trajanje in točke morajo sestavljati dopolnjene bloke', () => {
  const rateInput = { date: '2035-02-10', kind: 'old-age', pd: d(43) }
  for (const [months, pointsBps] of [[6, 1], [6, 199], [36, 0]]) {
    const result = assessRate({ ...rateInput, bonus: { months, pointsBps } })
    assert.equal(result.status, 'invalid-input')
    assert.equal(result.grossBps, undefined)
  }
  for (const [months, pointsBps] of [[6, 150], [6, 200], [36, 1000], [36, 1200]]) {
    const result = assessRate({ ...rateInput, bonus: { months, pointsBps } })
    assert.equal(result.status, 'determined')
    assert.equal(result.bonusBps, pointsBps)
  }
})
