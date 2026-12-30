import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { calculatePension, createPensionEngine, DEFAULT_CATALOG, describeAssessmentWindow } from '../src/index.js'
import { base, buy, claim, comp, d, input, kid, oldStart, run, traceFor } from './helpers.js'

test('matrika vsebuje vseh 83 avtomatiziranih referenčnih primerov', () => {
  const matrix=readFileSync(new URL('../../../PREGLED_SPECIFIKACIJ_ZPIZ-2O.md',import.meta.url),'utf8')
  const expected=[...matrix.matchAll(/^\| ([DPROT]\d\d) \|/gm)].map(([,id])=>id).sort()
  const folder=new URL('.',import.meta.url)
  const actual=readdirSync(folder).flatMap(file=>file.endsWith('.test.js')
    ? [...readFileSync(new URL(file,folder),'utf8').matchAll(/^test\('([DPROT]\d\d)'/gm)].map(([,id])=>id) : [])
  assert.equal(expected.length,83)
  assert.equal(new Set(actual).size,83)
  assert.deepEqual(actual.sort(),expected)
})

test('letne lestvice se ujemajo s potrjenimi tabelami specifikacije', () => {
  assert.deepEqual(DEFAULT_CATALOG.annual.map(r=>[
    r.from,r.ageA,r.ageB,r.ageEarly,r.penalty,r.base,r.annual,r.half,r.window,r.bService,
  ]),[
    ['2026-01-01',780,720,720,30,2950,136,68,24,'pdbd'],
    ['2027-01-01',780,720,720,30,2950,136,68,24,'pdbd'],
    ['2028-01-01',783,723,723,25,3000,139,70,26,'pdbd'],
    ['2029-01-01',786,726,726,25,3000,142,71,28,'pdbd'],
    ['2030-01-01',789,729,729,20,3000,145,73,30,'pdbd'],
    ['2031-01-01',792,732,732,20,3000,148,74,32,'pdbd'],
    ['2032-01-01',795,735,735,15,3000,151,76,34,'pdbd'],
    ['2033-01-01',798,738,738,15,3000,154,77,36,'pdbd'],
    ['2034-01-01',801,741,741,10,3000,157,79,38,'pdbd'],
    ['2035-01-01',804,744,null,null,3000,160,80,40,'pd'],
  ])
  for (const [date,years] of [['2027-12-31',24],['2028-01-01',26],['2028-01-02',26],
    ['2034-12-31',38],['2035-01-01',40],['2035-01-02',40]]) {
    assert.equal(describeAssessmentWindow({date}).windowYears,years)
  }
})

test('katalog zavrne prekrivanje, vrzel in nepotrjeno pravilo', () => {
  for (const boundary of ['2027-12-31','2028-01-02']) {
    const copy=structuredClone(DEFAULT_CATALOG)
    copy.annual[1].until=boundary
    assert.throws(()=>createPensionEngine(copy),/invalid-rule-catalog-periods/)
  }
  const copy=structuredClone(DEFAULT_CATALOG)
  copy.rules.purpose.status='draft'
  assert.throws(()=>createPensionEngine(copy),/invalid-rule-catalog/)
})

test('različica kataloga je pripeta in kopija je nespremenljiva', () => {
  const copy=structuredClone(DEFAULT_CATALOG)
  copy.version='test-snapshot-1'
  const engine=createPensionEngine(copy)
  copy.annual[0].window=1
  const result=engine.describeAssessmentWindow({ date:'2026-06-10' })
  assert.equal(result.windowYears,24)
  assert.equal(result.versions.catalog,'test-snapshot-1')
  assert.equal(engine.calculate(input()).issues[0].code,'rules-version-mismatch')
  assert.equal(describeAssessmentWindow({date:'2026-06-10'}).versions.catalog,DEFAULT_CATALOG.version)
})

test('enak vhod v dveh odjemalcih vrne enako sled tudi brez omrežnih in UI globalov', () => {
  const common=input({snapshot:oldStart('2026-06-10'),award:claim('2026-06-10','2026-06-09')})
  const fromPublicForm={...common}
  const fromProfessionalForm=JSON.parse(JSON.stringify(common))
  const poison=()=>{ throw new Error('nepričakovan dostop do okolja') }
  const globals=['fetch','document','window','localStorage','XMLHttpRequest','WebSocket','navigator']
  const previous=globals.map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)])
  try {
    for (const key of globals) Object.defineProperty(globalThis,key,{get:poison,configurable:true})
    const publicResult=calculatePension(fromPublicForm)
    const professionalResult=calculatePension(fromProfessionalForm)
    assert.deepEqual(publicResult, professionalResult)
    assert.equal(publicResult.rate.grossBps,6350)
    traceFor(publicResult,publicResult.rate,'regular')
  } finally {
    for (const [key,desc] of previous) {
      if (desc) Object.defineProperty(globalThis,key,desc)
      else delete globalThis[key]
    }
  }
})

test('sled in napake ne odmevajo nepotrebnih identifikatorjev', () => {
  const output=run({ name:'izmisljeno-ime-za-preizkus',
    purchases:[buy('interni-id-dokupa','2026-06-10',d(1))] })
  assert.doesNotMatch(JSON.stringify(output),/izmisljeno-ime-za-preizkus|interni-id-dokupa/)
  assert.equal(output.trace[output.serviceAtReference.traceId].detail.purchases.length,1)
  assert.ok(output.trace.some(entry=>entry.rule.id==='purchase'))
})

test('nepotrjena upravičenost do dodatka zadrži odmero in ohrani prvi datum', () => {
  const output=run({snapshot:oldStart('2026-06-10'),award:claim('2026-06-10','2026-06-09'),
    allowances:{children:[{...kid('one'),eligible:null}]} })
  assert.equal(output.rate.status,'missing-data')
  assert.equal(output.rate.reason,'allowance-eligibility-unconfirmed')
  assert.equal(output.starost.date,'2026-06-10')
})

test('že zaščiteni stari dokup ne sprosti meje za drug, nov dokup', () => {
  const output=calculatePension(input({
    transition:{purchase:{ requestDate:'2025-12-31',decisionDate:'2026-01-05',establishesEligibility:true,purchaseId:'old' }},
    purchases:[
      buy('old','2026-06-10',d(3,1),{requestDate:'2025-12-31'}),
      buy('new','2026-06-10',d(3,1),{requestDate:'2026-02-01'}),
    ],
  }))
  assert.equal(output.issues[0].code,'purchase-limit')
})

test('odhod in prostovoljna vključitev se ob uveljavitvi presojata ločeno', () => {
  const output=run({ snapshot:oldStart('2026-06-10'),award:claim('2026-06-12','2026-06-09'),
    periods:[{from:'2026-06-10',until:'2026-07-01',kind:'voluntary',evidence:'confirmed'}] })
  assert.equal(output.right.status,'not-eligible')
  assert.equal(output.right.reason,'compulsory-insurance-continues')
})

test('različica za leto uveljavitve se znova presodi ob prehodu', () => {
  const output=run({birthDate:'1967-12-31',asOf:'2028-01-01',
    snapshot:oldStart('2027-12-31'),periods:[comp('2027-12-31','2028-01-01')],
    award:claim('2028-01-01','2027-12-31') })
  assert.equal(output.starost.date,'2027-12-31')
  assert.equal(output.right.status,'review')
  assert.equal(output.rate.grossBps,undefined)
})

test('razvrščena doba brez potrjenega polnega časa ne sproži izplačila 40 %', () => {
  const output=run({snapshot:oldStart('2026-06-10'),
    periods:[{from:'2026-06-10',until:'2027-01-01',kind:'classified',evidence:'confirmed',
      credit:{zd:true,pd:true,pdbd:true},compulsory:true}],part:{requestDate:'2026-06-09'} })
  assert.equal(output.part.status,'review')
  assert.equal(output.part.sharePercent,undefined)
})

test('pri zahtevku brez retroaktivnosti je začetek po 111/2 podprt', () => {
  const output=run({snapshot:base('2026-06-10',d(15)),birthDate:'1961-06-10',
    award:claim('2026-06-10','2026-06-09','old-age',{
      requestDate:'2026-07-02',noRetroactiveClaim:true,
    })})
  assert.equal(output.right.date,'2026-06-10')
  assert.equal(output.payment.date,'2026-08-01')
  assert.equal(traceFor(output,output.payment,'payment').detail.branch,'111/2')
})
