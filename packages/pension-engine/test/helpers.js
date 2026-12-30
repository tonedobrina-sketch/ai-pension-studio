import assert from 'node:assert/strict'
import { calculatePension, assessRate, DEFAULT_CATALOG } from '../src/index.js'

export const d = (years=0, months=0, days=0) => ({ years, months, days })
export const base = (date, zd=d(), pd=zd, pdbd=pd, thresholdDates={}) =>
  ({ date, zd, pd, pdbd, thresholdDates })
export const comp = (from, until, evidence='confirmed') => ({ from, until, evidence, kind: 'compulsory' })
export const voluntary = (from, until) => ({ from, until, kind: 'voluntary', evidence: 'confirmed' })
export const buy = (id, effectiveDate, duration, extra={}) =>
  ({ id, effectiveDate, duration, evidence: 'confirmed', paid: true, ...extra })
export const claim = (date, lastInsuredDay, kind='old-age', extra={}) =>
  ({ date, lastInsuredDay, kind, endedInsurance: true, ...extra })
export const oldStart = (date, years=40) => base(date, d(years), d(years), d(years),
  years === 40 ? { pd40: date, pdbd40: date } : {})
export const snapshotForA = (date, years) => base(date, d(years))
export const history = (recognizedFrom, purpose='age-reduction', decisionDate) =>
  ({ recognizedFrom, purpose, decisionDate })
export const kid = (id, previous) => ({ id, eligible: true, previous })

export function input(overrides={}) {
  return {
    birthDate: '1966-06-10', asOf: '2026-06-10', through: '2050-01-01',
    rulesVersion: DEFAULT_CATALOG.version,
    mode: 'confirmed', scope: 'personal', specialConditions: 'none',
    transition: { conditionsMetBy2025: false },
    snapshot: base('2026-06-10', d(15)),
    ...overrides,
  }
}

export function run(overrides) {
  const result = calculatePension(input(overrides))
  assert.equal(result.status, 'evaluated', JSON.stringify(result.issues))
  return result
}

export function traceFor(output, field, rule) {
  assert.equal(typeof field.traceId, 'number')
  const item = output.trace[field.traceId]
  assert.equal(item.rule.id, rule)
  assert.equal(item.rule.version, '1.0')
  assert.match(item.rule.url, /^https:\/\/pisrs\.si\//)
  assert.ok(item.rule.article)
  assert.equal(output.versions.catalog, DEFAULT_CATALOG.version)
  return item
}

export function first(output, date, path='B') {
  assert.equal(output.starost.date, date)
  assert.equal(output.starost.path, path)
  traceFor(output, output.starost, path === 'A' ? 'retirementA'
    : path === 'historical' ? 'protection' : date >= '2035-01-01' ? 'retirementB2035' : 'retirementB')
}

export function rate(output, bps) {
  assert.equal(output.rate.grossBps, bps, JSON.stringify(output.rate))
  traceFor(output, output.rate, 'regular')
}

export function standalone(date, pd, months, pointsBps, expected, extras={}) {
  const result = assessRate({ date, pd, kind: 'old-age', bonus: { months, pointsBps }, ...extras })
  assert.equal(result.status, 'determined')
  assert.equal(result.grossBps, expected)
  traceFor(result, result, 'regular')
  return result
}

export function early(output, date, bps, numerator) {
  assert.equal(output.early.date, date)
  traceFor(output, output.early, 'early')
  assert.equal(output.rate.penalty.bps, bps)
  if (numerator !== undefined) assert.deepEqual(output.rate.effectiveBps, { numerator, denominator: 10000 })
  traceFor(output, output.rate.penalty, 'penalty')
}
