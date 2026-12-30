import test from 'node:test'
import assert from 'node:assert/strict'
import { base, claim, comp, d, first, oldStart, rate, run, snapshotForA, traceFor } from './helpers.js'

function career(birthDate, start, end, award) {
  return run({ birthDate, asOf: end, snapshot: base(start),
    periods: [comp(start, end)], award })
}

test('D01', () => {
  const output = career('1966-06-10', '1986-06-10', '2026-06-10', claim('2026-06-10','2026-06-09'))
  first(output, '2026-06-10')
  rate(output, 6350)
  assert.equal(output.rate.penalty, null)
})
test('D02', () => {
  const output = career('1967-06-10', '1987-06-10', '2027-06-10', claim('2027-06-10','2027-06-09'))
  first(output, '2027-06-10')
  rate(output, 6350)
})
test('D03', () => {
  const output = career('1968-05-10', '1988-05-10', '2028-08-10', claim('2028-08-10','2028-08-09'))
  first(output, '2028-08-10')
  rate(output, 6475)
  assert.equal(output.accrual.months, 0)
  assert.deepEqual(output.serviceAtReference.pdbd, d(40,3))
})
test('D04', () => {
  const output = run({ birthDate:'1967-10-10', asOf:'2028-01-10', snapshot:oldStart('2028-01-10') })
  first(output,'2028-01-10')
})
test('D05', () => {
  const output = run({ birthDate:'1967-11-20', asOf:'2028-01-10', snapshot:oldStart('2028-01-10') })
  first(output,'2028-02-20')
})
test('D06', () => {
  const output = run({ birthDate:'1968-09-20', asOf:'2028-12-20', snapshot:oldStart('2028-12-20') })
  first(output,'2028-12-20')
})
test('D07', () => {
  const output = career('1968-10-20', '1988-10-20', '2029-04-20', claim('2029-04-20','2029-04-19'))
  first(output,'2029-04-20')
  rate(output,6700)
  assert.equal(output.rate.bonusBps,150)
})
test('D08', () => {
  const output = run({ birthDate:'1962-02-10', snapshot:snapshotForA('2026-01-01',20),
    award:claim('2027-02-10','2025-12-31') })
  first(output,'2027-02-10','A')
  rate(output,3630)
  assert.equal(output.thresholds.pd40,null)
})
test('D09', () => {
  const output = run({ birthDate:'1963-11-10', snapshot:snapshotForA('2026-01-01',15),
    award:claim('2029-05-10','2025-12-31') })
  first(output,'2029-05-10','A')
  rate(output,3000)
  assert.equal(output.payment.status,'missing-data')
})
test('D10', () => {
  const output = run({ birthDate:'1961-01-10', specialConditions:'unresolved',
    snapshot:base('2026-01-01',d(14,11),d(15),d(14,11)) })
  assert.equal(output.thresholds.zd15,null)
  assert.equal(output.starost.status,'review')
  assert.equal(output.starost.date,undefined)
})
test('D11', () => {
  const early = career('1972-06-10','1992-06-10','2033-12-10', claim('2033-12-10','2033-12-09'))
  first(early,'2033-12-10')
  rate(early,7300)
  assert.deepEqual(early.serviceAtReference.pdbd,d(41,6))
  const later = career('1972-06-10','1992-06-10','2034-03-10', claim('2034-03-10','2034-03-09'))
  first(later,'2033-12-10')
  rate(later,7375)
  assert.equal(later.right.date,'2034-03-10')
})
test('D12', () => {
  const firstAward = career('1973-02-10','1993-02-10','2034-11-10', claim('2034-11-10','2034-11-09'))
  first(firstAward,'2034-11-10')
  rate(firstAward,7375)
  assert.deepEqual(firstAward.serviceAtReference.pdbd,d(41,9))
  const later = career('1973-02-10','1993-02-10','2035-02-10', claim('2035-02-10','2035-02-09'))
  first(later,'2034-11-10')
  rate(later,7600)
  assert.deepEqual(later.serviceAtReference.pd,d(42))
  for (const [asOf, months] of [['2034-08-10',18],['2034-12-31',18],['2035-01-01',18],
    ['2035-02-09',18],['2035-02-10',24],['2035-02-11',24]]) {
    const output = run({ birthDate:'1973-02-10', asOf, mode:'hypothetical',
      snapshot:base('1993-02-10'), periods:[comp('1993-02-10','2035-02-12','hypothetical')] })
    assert.equal(output.accrual.months,months,asOf)
  }
})
test('D13', () => {
  const output = run({ birthDate:'1973-08-10', asOf:'2035-01-01',
    snapshot:base('2034-01-01',d(41),d(41),d(41), { pd40:'2033-01-01', pdbd40:'2033-01-01' }) })
  first(output,'2035-08-10')
  assert.equal(output.accrual.status,'missing-data')
})
test('D14', () => {
  const output = career('1966-06-15','1986-06-15','2028-01-01',
    claim('2028-01-01','2027-12-31','old-age',{ requestDate:'2027-12-15' }))
  first(output,'2026-06-15')
  assert.equal(output.payment.date,'2028-01-01')
  rate(output,6925)
  traceFor(output,output.payment,'payment')
})
test('D15', () => {
  const output = run({ birthDate:'1965-06-15',
    transition:{ confirmedFirstDate:'2025-06-15', conditionsMetBy2025:true },
    snapshot:oldStart('2025-06-15') })
  first(output,'2025-06-15','historical')
  assert.deepEqual(output.transition.provisions,['160/1'])
  assert.equal(output.rate.status,'outside-scope')
})
test('D16', () => {
  const output = run({ birthDate:'1968-09-10', asOf:'2028-04-10',
    snapshot:base('2028-04-10',d(39,6)), periods:[comp('2028-10-10','2030-01-01')] })
  first(output,'2029-04-10')
  assert.equal(output.thresholds.pdbd40.date,'2029-04-10')
})
test('D17', () => {
  const output = run({ birthDate:'1967-04-10',asOf:'2027-04-10',
    snapshot:oldStart('2027-04-10'), periods:[comp('2027-04-10','2030-04-10')],
    award:{ date:'2027-04-10',kind:'old-age' } })
  first(output,'2027-04-10')
  assert.equal(output.right.reason,'end-of-compulsory-insurance-unproven')
  assert.equal(output.part.status,'not-requested')
})
test('D18', () => {
  const output = run({ birthDate:'1968-02-29', asOf:'2028-01-01', snapshot:oldStart('2028-01-01') })
  first(output,'2028-05-29')
})
