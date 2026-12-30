import test from 'node:test'
import assert from 'node:assert/strict'
import { calculatePension, describeAssessmentWindow } from '../src/index.js'
import { base, buy, comp, d, first, history, input, kid, oldStart, run, standalone, traceFor } from './helpers.js'

const military = (months, previous) => ({ months, eligible:true, previous })

function partScenario(asOf, part, allowances) {
  return run({ birthDate:'1967-06-10',asOf,snapshot:oldStart('2027-06-10'),
    periods:[comp('2027-06-10','2032-06-10')], part, allowances })
}

test('R01', () => {
  const output=standalone('2027-06-10',d(40),0,0,6670,
    {allowances:{children:[kid('first'),kid('second')]}})
  assert.equal(output.childBps,320)
})
test('R02', () => {
  const output=partScenario('2027-06-10',{requestDate:'2027-06-09'},
    {children:[kid('first'),kid('second')]})
  assert.equal(output.part.basisBps,6350)
  assert.equal(output.part.sharePercent,40)
  assert.equal(output.part.childBps,0)
  traceFor(output,output.part,'part')
  assert.equal(output.trace[output.part.basisTraceId].rule.id,'regular')
})
test('R03', () => {
  const previous=history('2026-01-01')
  const output=standalone('2029-06-10',d(40),0,0,6550,
    {allowances:{children:[kid('first',previous),kid('second',previous)]}})
  assert.equal(output.childBps,0)
})
test('R04', () => {
  const output=standalone('2028-06-10',d(40),0,0,6795,
    {allowances:{children:[kid('first',history('2026-05-01')),kid('second'),kid('third')]}})
  assert.equal(output.childBps,320)
})
test('R05', () => {
  const output=standalone('2027-06-10',d(40),0,0,6510,
    {allowances:{children:[kid('first',history('2025-12-31','age-reduction','2026-01-20'))]}})
  assert.equal(output.childBps,160)
})
test('R06', () => {
  for (const [months,days,points] of [[4,29,0],[5,0,80],[8,29,80],[9,0,120],[12,0,160],[15,0,200]]) {
    const output=standalone('2026-06-10',d(40),0,0,6350+points,
      {allowances:{military:{...military(months),days}}})
    assert.equal(output.militaryBps,points)
  }
})
test('R07', () => {
  const output=partScenario('2027-06-10',{requestDate:'2027-06-09'},{military:military(13)})
  assert.equal(output.part.basisBps,6350)
  assert.equal(output.part.militaryBps,0)
  standalone('2027-06-10',d(40),0,0,6510,{allowances:{military:military(13)}})
})
test('R08', () => {
  const request={requestDate:'2027-06-09',establishedFrom:'2027-06-10',establishedBasisBps:6350}
  for (const [asOf,share] of [['2028-01-01',40],['2030-06-09',40],['2030-06-10',20]]) {
    const output=partScenario(asOf,request)
    assert.equal(output.part.basisBps,6350)
    assert.equal(output.part.sharePercent,share)
    assert.equal(output.part.laterFrom,'2030-06-10')
  }
})
test('R09', () => {
  const output=partScenario('2027-06-21',{requestDate:'2027-06-20'})
  assert.equal(output.part.startDate,'2027-06-21')
  assert.equal(output.part.sharePercent,40)
})
test('R10', () => {
  const output=calculatePension(input({snapshot:base('2026-06-10',d(39),d(39),d(40))}))
  assert.equal(output.issues[0].code,'inconsistent-service')
  assert.equal(output.starost,undefined)
})
test('R11', () => {
  const output=calculatePension(input({snapshot:{date:'2026-06-10',totalWorkingYears:40},
    purchases:[buy('stated','2026-06-10',d(3))]}))
  assert.equal(output.issues[0].code,'missing-service-breakdown')
})
test('R12', () => {
  const output=run({snapshot:base('2026-06-10',d(40),d(40),d(37)),
    purchases:[buy('credited','2026-06-10',d(3),{includedInSnapshot:true})]})
  assert.deepEqual(output.serviceAtReference.pd,d(40))
  assert.deepEqual(output.serviceAtReference.pdbd,d(37))
})
test('R13', () => {
  const output=standalone('2028-01-01',d(40),0,0,6475)
  assert.equal(output.assessmentWindowYears,26)
})
test('R14', () => {
  const options={birthDate:'1968-06-01',asOf:'2028-08-01',snapshot:base('2026-06-01',d(37,11)),
    periods:[comp('2026-06-01','2028-07-01','hypothetical')]}
  const conditional=run({...options,mode:'hypothetical'})
  assert.deepEqual(conditional.serviceAtReference.pdbd,d(40))
  first(conditional,'2028-09-01')
  assert.equal(conditional.starost.status,'scenario')
  const confirmed=run(options)
  assert.deepEqual(confirmed.serviceAtReference.pdbd,d(37,11))
  assert.equal(confirmed.starost.path,'A')
})
test('R15', () => {
  const options={specialConditions:'unresolved',snapshot:oldStart('2026-06-10')}
  assert.equal(run(options).starost.status,'review')
  const standard=run({...options,scope:'standard-scenario'})
  first(standard,'2026-06-10')
  assert.equal(standard.starost.status,'scenario')
  assert.equal(standard.starost.scope,'excluding-special-conditions')
  assert.equal(standard.right.status,'outside-scope')
})
test('R16', () => {
  const output=run({ snapshot:base('2026-06-10',d(37)),
    transition:{proceedingStarted:'2025-12-31',purchase:{
      requestDate:'2025-12-31',decisionDate:'2026-01-05',establishesEligibility:true,purchaseId:'previous'
    }},
    purchases:[buy('previous','2026-06-10',d(3,1),{requestDate:'2025-12-31'})] })
  assert.deepEqual(output.transition.provisions,['159/1','160/3'])
  assert.equal(output.rate.status,'outside-scope')
})
test('R17', () => {
  const result=describeAssessmentWindow({date:'2033-06-10',confirmedUsableYears:34})
  assert.equal(result.windowYears,36)
  assert.equal(result.yearsBeforeExclusion,34)
  assert.equal(result.excludedYears,3)
  assert.equal(result.yearsAfterExclusion,31)
  traceFor(result,result,'assessment')
})
