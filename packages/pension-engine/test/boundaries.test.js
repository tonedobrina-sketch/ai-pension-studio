import test from 'node:test'
import assert from 'node:assert/strict'
import { addCalendarMonths, assessRate } from '../src/index.js'
import { base, buy, claim, comp, d, first, history, kid, oldStart, rate, run, standalone, traceFor } from './helpers.js'

test('T01', () => {
  const options={birthDate:'1966-01-10',snapshot:oldStart('2026-01-10'),
    periods:[comp('2026-01-10','2027-01-10'),comp('2027-05-10','2030-05-10')]}
  let output=run({...options,asOf:'2027-03-10'})
  assert.equal(output.accrual.months,12)
  assert.equal(output.accrual.pointsBps,300)
  output=run({...options,asOf:'2029-05-10'})
  assert.equal(output.accrual.months,36)
  assert.equal(output.accrual.pointsBps,900)
  assert.equal(run({...options,asOf:'2030-05-10'}).accrual.pointsBps,900)
})
test('T02', () => {
  const result=standalone('2027-06-10',d(43,6),36,900,7318,
    {remainder37_13:{before:d(0,4),after:d(0,2)}})
  assert.equal(result.regularBps,6418)
  assert.equal(result.bonusBps,900)
  assert.equal(result.trace.find(step=>step.rule.id==='remainder').detail.combinedMonths,6)
})
test('T03', () => {
  // 10. 6. 2032 is the reference age day in the 2027 regime.
  for (const [date,months,bps] of [['2027-08-10',58,1740],['2027-08-09',59,1770],['2027-07-10',59,1770]]) {
    const output=assessRate({date,kind:'early',birthDate:'1967-06-10',pd:d(40),
      bonus:{months:0,pointsBps:0}})
    assert.equal(output.penalty.months,months)
    assert.equal(output.penalty.bps,bps)
    traceFor(output,output.penalty,'penalty')
  }
})
test('T04', () => {
  const allowances={children:[kid('first',history('2027-06-10'))]}
  const part=run({birthDate:'1967-06-10',asOf:'2027-06-10',
    snapshot:oldStart('2027-06-10'),periods:[comp('2027-06-10','2028-06-10')],
    part:{requestDate:'2027-06-09',confirmedEligibilityDate:'2027-06-10'},allowances})
  assert.equal(part.part.childBps,0)
  assert.equal(part.part.basisBps,6350)
  assert.equal(standalone('2028-06-10',d(40),0,0,6475,{allowances}).childBps,0)
})
test('T05', () => {
  const output=run({birthDate:'1967-06-10',asOf:'2027-06-10',snapshot:oldStart('2027-06-10'),
    periods:[comp('2027-06-10','2028-06-10')],part:{requestDate:'2027-06-08'} })
  assert.equal(output.part.startDate,'2027-06-10')
  assert.equal(output.part.sharePercent,40)
})
test('T06', () => {
  for (const [original,months,expected] of [
    ['2024-02-29',12,'2025-02-28'],['2023-01-31',1,'2023-02-28'],['2024-01-31',1,'2024-02-29'],
    ['2023-01-31',2,'2023-03-31'],['2024-01-31',2,'2024-03-31'],
  ]) assert.equal(addCalendarMonths(original,months),expected)
})
test('T07', () => {
  const allowances={military:{eligible:true,months:6,previous:history('2025-12-31','age-reduction','2026-01-20')}}
  assert.equal(standalone('2026-06-10',d(40),0,0,6350,{allowances,kind:'part'}).militaryBps,0)
  assert.equal(standalone('2026-06-10',d(40),0,0,6430,{allowances}).militaryBps,80)
})
test('T08', () => {
  const snapshot=base('2026-06-01',d(39),d(39),d(38))
  const purchases=[buy('included','2026-06-01',d(1),{includedInSnapshot:true}),
    buy('future','2026-07-01',d(1),{evidence:'hypothetical'})]
  const options={asOf:'2026-08-01',snapshot,purchases}
  assert.deepEqual(run(options).serviceAtReference.pd,d(39))
  const hypothetical=run({ ...options,mode:'hypothetical',
    periods:[{from:'2026-07-01',until:'2026-08-01',kind:'unclassified',evidence:'confirmed'}] })
  assert.deepEqual(hypothetical.serviceAtReference.pd,d(40))
  assert.deepEqual(hypothetical.serviceAtReference.pdbd,d(38))
  assert.equal(hypothetical.serviceAtReference.recognizedOnly,true)
  assert.equal(hypothetical.starost.status,'review')
})
test('T09', () => {
  const output=run({birthDate:'1967-06-10',asOf:'2027-08-01',snapshot:oldStart('2027-06-10'),
    periods:[comp('2027-06-10','2027-07-02')],
    award:claim('2027-07-02','2027-07-01','old-age',{
      requestDate:'2027-07-03',confirmedPaymentDate:'2027-08-01'
    })})
  first(output,'2027-06-10')
  assert.equal(output.right.date,'2027-07-02')
  assert.equal(output.payment.date,'2027-08-01')
})
test('T10', () => {
  for (const [transition,article] of [
    [{proceedingStarted:'2025-12-31'},'159/1'],
    [{conditionsMetBy2025:true},'160/1'],
  ]) {
    const output=run({transition,snapshot:oldStart('2026-06-10'),
      award:claim('2026-06-10','2026-06-09')})
    assert.deepEqual(output.transition.provisions,[article])
    assert.equal(output.rate.status,'outside-scope')
    assert.equal(output.rate.grossBps,undefined)
  }
})
test('T11', () => {
  const output=run({birthDate:'1959-01-01',asOf:'2026-02-01',
    transition:{confirmedFirstDate:'2019-01-01'},snapshot:oldStart('2019-01-01'),
    periods:[comp('2019-01-01','2026-02-02')],bonus:{eligible161_3:true,oldEligibilityDate:'2019-01-01'} })
  assert.equal(output.accrual.months,36)
  assert.equal(output.accrual.pointsBps,1000)
  assert.ok(output.trace.some(step=>step.rule.id==='bonus2019'))
})
test('T12', () => {
  const options={birthDate:'1959-11-01',
    transition:{confirmedFirstDate:'2019-11-01'},snapshot:oldStart('2019-11-01'),
    periods:[comp('2019-11-01','2020-05-01')],bonus:{eligible161_3:true,oldEligibilityDate:'2019-11-01'} }
  assert.equal(run({...options,asOf:'2019-12-31'}).accrual.pointsBps,0)
  assert.equal(run({...options,asOf:'2020-04-30'}).accrual.pointsBps,0)
  const valued=run({...options,asOf:'2020-05-01'}).accrual
  assert.equal(valued.months,6)
  assert.equal(valued.pointsBps,150)
})
test('T13', () => {
  const output=run({birthDate:'1968-02-29',asOf:'2035-01-01',
    snapshot:base('2035-01-01',d(15),d(15),d(15),{zd15:'2035-01-01'})})
  assert.equal(output.starost.status,'review')
  assert.equal(output.starost.reason,'leap-birthday-legal-date')
  assert.equal(output.starost.technicalCandidate,'2035-02-28')
  assert.equal(output.starost.date,undefined)
})
test('T14', () => {
  const past=history('2026-01-01')
  const allowances={children:[kid('first',past)],military:{eligible:true,months:6,previous:past}}
  const part=run({birthDate:'1966-01-01',asOf:'2026-01-01',snapshot:oldStart('2026-01-01'),
    periods:[comp('2026-01-01','2028-01-01')],part:{requestDate:'2025-12-31',confirmedEligibilityDate:'2026-01-01'},allowances})
  assert.equal(part.part.childBps,0)
  assert.equal(part.part.militaryBps,0)
  const later=standalone('2028-01-01',d(40),0,0,6475,{allowances})
  assert.equal(later.childBps,0)
  assert.equal(later.militaryBps,0)
})
test('T15', () => {
  const output=run({ part:{reentryAfterFullPension:true,previousLaw:true},
    allowances:{children:[kid('first')],military:{eligible:true,months:6}} })
  assert.equal(output.part.status,'outside-scope')
  assert.equal(output.part.childBps,0)
  assert.equal(output.part.militaryBps,0)
  traceFor(output,output.part,'reentry')
})
test('T16', () => {
  const output=run({birthDate:'1966-01-01',asOf:'2027-07-01',
    snapshot:oldStart('2026-01-01'),periods:[comp('2026-01-01','2026-07-01'),comp('2027-01-01','2027-07-01')],
    award:claim('2027-07-01','2027-06-30'),
    bonus:{unresolvedHistory:true,confirmed:{through:'2026-07-01',months:6,pointsBps:150}}})
  first(output,'2026-01-01')
  assert.deepEqual(output.accrual.known,{months:6,pointsBps:150})
  assert.equal(output.rate.status,'review')
  assert.equal(output.rate.grossBps,undefined)
})
