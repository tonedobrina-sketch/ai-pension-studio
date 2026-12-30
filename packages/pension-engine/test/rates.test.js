import test from 'node:test'
import assert from 'node:assert/strict'
import { base, buy, claim, comp, d, first, kid, oldStart, rate, run, standalone, voluntary } from './helpers.js'

function cohort(date, lastInsuredDay, config={}) {
  return run({ birthDate:'1966-01-10', asOf:date, snapshot:oldStart('2026-01-10'),
    periods:[comp('2026-01-10',date)], award:claim(date,lastInsuredDay), ...config })
}
test('O01', () => {
  standalone('2026-06-10',d(40),0,0,6350)
})
test('O02', () => {
  const result=cohort('2026-07-09','2026-07-08')
  rate(result,6350)
  assert.equal(result.accrual.months,0)
  assert.deepEqual(result.serviceAtReference.pd,d(40,5,29))
})
test('O03', () => {
  const result=cohort('2026-07-10','2026-07-09')
  rate(result,6500)
  assert.equal(result.accrual.months,6)
  assert.deepEqual(result.serviceAtReference.pd,d(40,6))
})
test('O04', () => {
  const result=run({ birthDate:'1966-12-10',asOf:'2026-07-10',
    snapshot:oldStart('2026-01-10'),periods:[comp('2026-01-10','2026-07-11')],
    part:{requestDate:'2026-07-08'} })
  assert.equal(result.accrual.pointsBps,150)
  assert.equal(result.accrual.months,6)
  first(result,'2026-12-10')
  assert.equal(result.part.sharePercent ?? null,null)
  assert.equal(result.part.basisBps ?? null,null)
})
test('O05', () => {
  const result=cohort('2027-01-10','2027-01-09')
  rate(result,6650)
  assert.equal(result.rate.bonusMonths,12)
})
test('O06', () => {
  const result=cohort('2028-01-10','2028-01-09')
  rate(result,7075)
  assert.equal(result.rate.bonusBps,600)
})
test('O07', () => {
  const result=cohort('2029-01-10','2029-01-09')
  rate(result,7450)
  assert.equal(result.rate.bonusMonths,36)
})
test('O08', () => {
  const result=cohort('2029-07-10','2029-07-09')
  rate(result,7521)
  assert.equal(result.rate.regularBps,6621)
})
test('O09', () => {
  standalone('2026-06-10',d(46),36,900,7658)
  standalone('2026-06-10',d(46),36,900,7818,{allowances:{children:[kid('one')]}})
})
test('O10', () => {
  standalone('2027-06-10',d(43),12,300,6922)
})
test('O11', () => {
  const result=run({ birthDate:'1966-07-01',asOf:'2027-07-01',snapshot:oldStart('2025-07-01'),
    periods:[comp('2025-07-01','2027-07-01')],bonus:{oldEligibilityDate:'2026-07-01'},
    award:claim('2027-07-01','2027-06-30') })
  rate(result,6786)
  assert.equal(result.rate.bonusBps,300)
  assert.ok(result.trace.some(t=>t.rule.id==='bonusOld'))
})
test('O12', () => {
  standalone('2026-06-10',d(44),36,900,7386)
})
test('O13', () => {
  const result=run({ birthDate:'1972-01-01',asOf:'2036-01-01',snapshot:oldStart('2032-01-01'),
    periods:[comp('2032-01-01','2036-01-01')],award:claim('2036-01-01','2035-12-31') })
  rate(result,8060)
  assert.equal(result.rate.bonusMonths,36)
})
test('O14', () => {
  const result=run({ birthDate:'1973-04-01',asOf:'2035-10-01',
    snapshot:base('2035-04-01',d(37)),
    purchases:[buy('three','2035-04-01',d(3))],
    periods:[comp('2035-04-01','2035-10-01')],award:claim('2035-10-01','2035-09-30') })
  first(result,'2035-04-01')
  rate(result,7150)
})
test('O15', () => {
  standalone('2028-06-10',d(35,6),0,0,5850)
})
test('O16', () => {
  standalone('2034-06-10',d(39,6),0,0,6847)
})
test('O17', () => {
  const result=run({ birthDate:'1964-06-10',asOf:'2027-06-10',snapshot:oldStart('2025-06-10'),
    periods:[voluntary('2025-06-10','2027-06-10')],
    bonus:{oldEligibilityDate:'2025-06-10'},award:claim('2027-06-10','2027-06-09') })
  rate(result,6622)
  assert.equal(result.accrual.pointsBps,0)
})
test('O18', () => {
  standalone('2027-06-10',d(43,5,29),36,900,7250)
  standalone('2027-06-10',d(43,6),36,900,7318)
})
test('O19', () => {
  standalone('2035-06-10',d(41),12,300,7300)
})
test('O20', () => {
  const result=run({ birthDate:'1967-06-10',asOf:'2026-06-10',snapshot:base('2026-06-10',d(44)) })
  first(result,'2027-06-10')
  assert.equal(result.thresholds.pdbd40.exact,false)
  assert.equal(result.accrual.status,'missing-data')
})
