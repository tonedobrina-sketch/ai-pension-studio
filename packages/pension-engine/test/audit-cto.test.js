// Revizijski testi CTO. Pričakovanja izhajajo iz specifikacije 1.0 §§ 1–2.
import test from 'node:test'
import assert from 'node:assert/strict'
import { calculatePension, DEFAULT_CATALOG } from '../src/index.js'

const years = years => ({ years, months: 0, days: 0 })
const options = {
  birthDate: '1967-12-31',
  asOf: '2028-01-15',
  through: '2035-01-01',
  mode: 'confirmed',
  specialConditions: 'none',
  rulesVersion: DEFAULT_CATALOG.version,
  snapshot: { date: '2028-01-15', zd: years(40), pd: years(40), pdbd: years(40) },
}

test('CTO-01: izpis po spremembi in neznan mejnik 40 PDBD ne dokazujeta prvega datuma', () => {
  const withMilestone = date => calculatePension({
    ...options, snapshot: { ...options.snapshot, thresholdDates: { pdbd40: date, pd40: date } },
  })
  assert.equal(withMilestone('2027-12-31').starost.date, '2027-12-31')
  assert.equal(withMilestone('2028-01-15').starost.date, '2028-03-31')
  const result = calculatePension(options).starost
  assert.ok(['missing-data', 'review'].includes(result.status), JSON.stringify(result))
  assert.equal(result.date, undefined)
})

test('CTO-02: 40 let PDBD ne more biti doseženih pred 40 leti PD', () => {
  const result = calculatePension({
    ...options, birthDate: '1967-11-30',
    snapshot: { ...options.snapshot, thresholdDates: { pdbd40: '2027-11-30', pd40: '2028-01-15' } },
  })
  assert.equal(result.status, 'invalid-input', JSON.stringify(result.thresholds))
})

test('CTO-03: zaznana zgodovinska pravica brez dokazljivega dne zahteva ločen status', () => {
  const input = {
    ...options, birthDate: '1965-01-01',
    transition: { conditionsMetBy2025: true },
    snapshot: {
      ...options.snapshot, thresholdDates: { pdbd40: '2025-08-01', pd40: '2025-08-01' },
    },
  }
  const known = calculatePension({
    ...input, transition: { ...input.transition, confirmedFirstDate: '2025-08-01' },
  })
  assert.equal(known.starost.date, '2025-08-01')
  const result = calculatePension(input)
  assert.deepEqual(result.transition.provisions, ['160/1'])
  assert.equal(result.starost.date, undefined, JSON.stringify(result.starost))
})
