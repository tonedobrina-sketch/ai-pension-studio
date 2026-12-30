import test from 'node:test'
import assert from 'node:assert/strict'
import { calculatePension } from '../src/index.js'
import { base, buy, claim, d, early, first, input, oldStart, rate, run, voluntary } from './helpers.js'

function acquiredWithPurchase(birthDate, day, previousDay, other={}) {
  return run({
    birthDate, asOf: day, snapshot: base(day,d(37)), purchases:[buy('three-years',day,d(3))],
    award:claim(day,previousDay,'early'), ...other,
  })
}
test('P01', () => {
  const output = acquiredWithPurchase('1967-06-10','2027-06-10','2027-06-09')
  early(output,'2027-06-10',1800,52070000)
  assert.deepEqual(output.serviceAtReference.pdbd,d(37))
  first(output,'2033-12-10','A')
})
test('P02', () => {
  const output=acquiredWithPurchase('1968-06-10','2028-09-10','2028-09-09')
  early(output,'2028-09-10',1500,55037500)
  rate(output,6475)
})
test('P03', () => {
  const output=acquiredWithPurchase('1970-08-10','2031-08-10','2031-08-09')
  early(output,'2031-08-10',1200,58960000)
  rate(output,6700)
})
test('P04', () => {
  const output=acquiredWithPurchase('1973-06-10','2035-06-10','2035-06-09',{
    award:claim('2035-06-10','2035-06-09')
  })
  first(output,'2035-06-10')
  rate(output,7000)
  assert.equal(output.rate.penalty,null)
  assert.equal(output.early.date,undefined)
})
test('P05', () => {
  const output=run({ birthDate:'1961-08-10',asOf:'2026-08-10',
    snapshot:base('2026-08-10',d(12)),purchases:[buy('three-years','2026-08-10',d(3))],
    award:claim('2026-08-10','2025-12-31') })
  first(output,'2026-08-10','A')
  rate(output,2950)
})
test('P06', () => {
  const output=run({ asOf:'2026-06-10',snapshot:base('2024-06-10',d(38)),
    periods:[voluntary('2024-06-10','2026-06-10')],
    award:claim('2026-06-10','2026-06-09','early') })
  early(output,'2026-06-10',1800,52070000)
  assert.equal(output.starost.path,'A')
  assert.equal(output.accrual.months,0)
})
test('P07', () => {
  const output=run({ birthDate:'1967-06-10',asOf:'2027-06-10',
    snapshot:oldStart('2027-06-10'),purchases:[buy('pre-2013','2012-12-20',d(3),{
      historicalPDBD:true,includedInSnapshot:true
    })],
    award:claim('2027-06-10','2027-06-09') })
  first(output,'2027-06-10')
  rate(output,6350)
  assert.deepEqual(output.serviceAtReference.pdbd,d(40))
})
test('P08', () => {
  const result=calculatePension(input({ mode:'hypothetical',
    purchases:[buy('new','2026-06-10',d(3,1),{evidence:'hypothetical'})] }))
  assert.deepEqual(result.issues,[{code:'purchase-limit',path:'purchases'}])
})
test('P09', () => {
  const output=acquiredWithPurchase('1967-06-10','2027-07-25','2027-07-24')
  early(output,'2027-07-25',1770)
  assert.equal(output.rate.penalty.months,59)
  assert.deepEqual(output.rate.penalty.missing,{months:58,days:16})
  assert.equal(output.rate.penalty.target,'2032-06-10')
})
test('P10', () => {
  const output=acquiredWithPurchase('1972-12-10','2034-09-10','2034-09-09')
  early(output,'2034-09-10',600)
  first(output,'2035-01-01')
  assert.equal(output.rate.penalty.bps,600)
})
test('P11', () => {
  const original=acquiredWithPurchase('1968-06-10','2028-09-10','2028-09-09')
  const later=acquiredWithPurchase('1968-06-10','2028-09-10','2028-09-09',{ asOf:'2030-09-10' })
  assert.deepEqual(later.rate.penalty,original.rate.penalty)
  assert.equal(later.rate.penalty.bps,1500)
})
test('P12', () => {
  const output=run({ birthDate:'1967-06-10',asOf:'2027-06-10',
    snapshot:oldStart('2027-06-10'),award:claim('2027-06-10','2027-06-09') })
  first(output,'2027-06-10')
  assert.equal(output.early.reason,'old-age-has-priority')
  assert.equal(output.rate.penalty,null)
})
