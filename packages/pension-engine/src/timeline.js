import { addDays, compareDates, durationOf, isDate, isDuration, maxDate, midpointDate, unitsOf } from './calendar.js'

export const TYPES = ['zd', 'pd', 'pdbd']
const ordinary = {
  compulsory: { zd: true, pd: true, pdbd: true },
  voluntary: { zd: true, pd: true, pdbd: false },
}

export class InputError extends Error {
  constructor(code, path) {
    super(code)
    this.code = code
    this.path = path
  }
}

export function requireInput(condition, code, path) {
  if (!condition) throw new InputError(code, path)
}

export function dates(value, keys, path) {
  for (const key of keys) {
    if (value[key] != null) requireInput(isDate(value[key]), 'invalid-date', path + '.' + key)
  }
}

function recognizePeriod(period, i, snapshotDate, mode) {
  const path = 'periods.' + i
  requireInput(period && typeof period === 'object', 'invalid-period', path)
  dates(period, ['from', 'until'], path)
  requireInput(isDate(period.from) && isDate(period.until) && snapshotDate < period.until &&
    period.from < period.until, 'invalid-period', path)
  requireInput(['compulsory', 'voluntary', 'classified', 'unclassified'].includes(period.kind), 'invalid-classification', path)
  requireInput(['confirmed', 'hypothetical'].includes(period.evidence), 'missing-evidence', path)
  if (period.evidence === 'hypothetical' && mode !== 'hypothetical') return null
  let credit = ordinary[period.kind]
  if (period.kind === 'classified') {
    credit = period.credit
    requireInput(credit && TYPES.every(type => typeof credit[type] === 'boolean') &&
      (!credit.zd || credit.pd) && (!credit.pdbd || credit.pd), 'invalid-classification', path)
  }
  if (period.requiredReview != null) {
    requireInput(typeof period.requiredReview === 'boolean', 'invalid-review-flag', path)
  }
  if (period.from < snapshotDate) {
    requireInput(period.evidence === 'confirmed' && credit && period.requiredReview !== true,
      'unconfirmed-continuous-history', path)
  }
  return {
    from: period.from,
    until: period.until,
    credit,
    kind: period.kind,
    evidence: period.evidence,
    // Explicit qualification is required for atypical classified periods.
    compulsory: period.kind === 'compulsory' ||
      (period.kind === 'classified' && period.compulsory === true),
    fullCompulsory: period.kind === 'compulsory' ||
      (period.kind === 'classified' && period.compulsory === true && period.fullTime === true),
    needsReview: period.requiredReview === true || !credit,
  }
}

function recognizePurchases(list, snapshotDate, mode, cap, historical) {
  const accepted = []
  const seen = new Set()
  let purchasedUnits = 0
  list.forEach((purchase, index) => {
    const path = 'purchases.' + index
    requireInput(purchase && typeof purchase === 'object', 'invalid-purchase', path)
    requireInput(typeof purchase.id === 'string' && purchase.id.length > 0 &&
      !seen.has(purchase.id), 'duplicate-purchase-id', path)
    seen.add(purchase.id)
    dates(purchase, ['effectiveDate', 'requestDate', 'confirmedProceedingStarted'], path)
    requireInput(isDuration(purchase.duration) && isDate(purchase.effectiveDate), 'invalid-purchase', path)
    requireInput(['confirmed', 'hypothetical', 'pending'].includes(purchase.evidence), 'missing-evidence', path)
    if (purchase.historicalPDBD === true) {
      requireInput(purchase.effectiveDate < '2013-01-01' &&
        purchase.evidence === 'confirmed' && purchase.paid === true, 'invalid-historical-classification', path)
    }
    if (purchase.evidence === 'pending' || (purchase.evidence === 'hypothetical' && mode !== 'hypothetical')) return
    if (purchase.evidence === 'confirmed') requireInput(purchase.paid === true, 'purchase-not-paid', path)
    const units = unitsOf(purchase.duration)
    const linkedDecision = purchase.requestDate != null && purchase.requestDate === historical.purchaseDate &&
      purchase.id === historical.purchaseId
    const linkedProceeding = purchase.confirmedProceedingStarted != null &&
      purchase.confirmedProceedingStarted === historical.proceedingDate &&
      purchase.requestDate === historical.proceedingDate
    requireInput(!(purchase.requestDate >= historical.modernFrom && purchase.effectiveDate < historical.modernFrom),
      'purchase-regime-unconfirmed', path)
    if (purchase.effectiveDate >= historical.modernFrom && !linkedDecision && !linkedProceeding) purchasedUnits += units
    if (purchase.includedInSnapshot === true) {
      requireInput(purchase.effectiveDate <= snapshotDate && purchase.evidence === 'confirmed', 'invalid-included-purchase', path)
      return
    }
    requireInput(purchase.effectiveDate >= snapshotDate, 'purchase-before-snapshot', path)
    accepted.push({
      date: purchase.effectiveDate, units, pdbd: purchase.historicalPDBD === true,
      evidence: purchase.evidence,
    })
  })
  requireInput(purchasedUnits <= cap * 30, 'purchase-limit', 'purchases')
  return accepted
}

function creditRuns(periods, type) {
  const runs = []
  for (const p of periods) {
    if (p.needsReview || !p.credit?.[type]) continue
    const last = runs.at(-1)
    if (last?.until === p.from) last.until = p.until
    else runs.push({ from: p.from, until: p.until })
  }
  return runs
}

function prefixTotals(entries, duration) {
  const totals = [0]
  for (const entry of entries) totals.push(totals.at(-1) + duration(entry))
  return totals
}

function throughIndex(entries, date, field) {
  let lower = 0
  let upper = entries.length
  while (lower < upper) {
    const middle = Math.floor((lower + upper) / 2)
    if (entries[middle][field] <= date) lower = middle + 1
    else upper = middle
  }
  return lower
}

export function buildTimeline(input, cap, historicPurchase) {
  const snapshot = input.snapshot
  requireInput(snapshot && isDate(snapshot.date), 'missing-snapshot', 'snapshot.date')
  requireInput(TYPES.every(type => isDuration(snapshot[type])), 'missing-service-breakdown', 'snapshot')
  const base = Object.fromEntries(TYPES.map(type => [type, unitsOf(snapshot[type])]))
  requireInput(base.zd <= base.pd && base.pdbd <= base.pd, 'inconsistent-service', 'snapshot')
  requireInput(snapshot.date >= input.birthDate && snapshot.date <= input.asOf, 'invalid-snapshot-date', 'snapshot.date')
  requireInput(Array.isArray(input.periods ?? []), 'invalid-periods', 'periods')
  requireInput(Array.isArray(input.purchases ?? []), 'invalid-purchases', 'purchases')
  const periods = (input.periods ?? [])
    .map((period, i) => recognizePeriod(period, i, snapshot.date, input.mode))
    .filter(Boolean)
    .sort((a, b) => compareDates(a.from, b.from))
  requireInput(periods.every((p, i) => i === 0 || p.from >= periods[i - 1].until),
    'overlapping-periods', 'periods')
  const continuous = periods[0]
  if (continuous && continuous.from < snapshot.date) {
    const included = durationOf(continuous.from, snapshot.date)
    requireInput(continuous.from >= input.birthDate && TYPES.every(type => !continuous.credit[type] || base[type] >= included),
      'inconsistent-continuous-history', 'periods')
  }
  const purchases = recognizePurchases(input.purchases ?? [], snapshot.date, input.mode, cap, historicPurchase)
    .sort((a, b) => compareDates(a.date, b.date))
  const credits = Object.fromEntries(TYPES.map(type => {
    const runs = creditRuns(periods, type)
    for (const run of runs) {
      run.openingUnits = run.from < snapshot.date ? durationOf(run.from, snapshot.date) : 0
    }
    const creditedPurchases = type === 'pdbd' ? purchases.filter(p => p.pdbd) : purchases
    return [type, {
      runs, creditedPurchases,
      runTotals: prefixTotals(runs, p => durationOf(p.from, p.until) - p.openingUnits),
      purchaseTotals: prefixTotals(creditedPurchases, p => p.units),
    }]
  }))
  const uncertainty = periods.find(period => period.needsReview)?.from ?? null
  const thresholdDates = snapshot.thresholdDates ?? {}
  requireInput(thresholdDates && typeof thresholdDates === 'object', 'invalid-history-date', 'snapshot.thresholdDates')
  for (const [key, date] of Object.entries(thresholdDates)) {
    const target = { zd15: ['zd', 15], pd40: ['pd', 40], pdbd40: ['pdbd', 40] }[key]
    requireInput(target && isDate(date) && date >= input.birthDate && date <= snapshot.date &&
      base[target[0]] >= target[1] * 360, 'invalid-history-date', 'snapshot.thresholdDates.' + key)
  }
  requireInput(!(thresholdDates.pd40 && thresholdDates.pdbd40 && thresholdDates.pd40 > thresholdDates.pdbd40),
    'inconsistent-threshold-dates', 'snapshot.thresholdDates')

  function unitsAt(type, date) {
    if (date < snapshot.date) return null
    const { runs, creditedPurchases, runTotals, purchaseTotals } = credits[type]
    const completed = throughIndex(runs, date, 'until')
    const active = runs[completed]
    const partial = active && active.from < date ? durationOf(active.from, date) - active.openingUnits : 0
    return base[type] + runTotals[completed] + partial +
      purchaseTotals[throughIndex(creditedPurchases, date, 'date')]
  }

  function findThreshold(type, years) {
    const goal = years * 360
    if (base[type] >= goal) {
      const known = thresholdDates[type + years]
      if (known) return { date: known, exact: true }
      if (type === 'pd' && years === 40 && thresholdDates.pdbd40) {
        return { date: thresholdDates.pdbd40, exact: false }
      }
      if (type === 'pdbd' && years === 40 && thresholdDates.pd40) {
        const earliest = thresholdDates.pd40
        return earliest === snapshot.date ? { date: earliest, exact: true }
          : { date: snapshot.date, exact: false, earliest }
      }
      return { date: snapshot.date, exact: false }
    }
    const { runs, creditedPurchases } = credits[type]
    let lower = snapshot.date
    let upper = maxDate(lower, runs.at(-1)?.until ?? lower, creditedPurchases.at(-1)?.date ?? lower)
    if (unitsAt(type, upper) < goal) return null
    // The date index and displayed duration now use the same monotone sum.
    while (lower < upper) {
      const date = midpointDate(lower, upper)
      if (unitsAt(type, date) >= goal) upper = date
      else lower = addDays(date, 1)
    }
    return { date: lower, exact: true }
  }

  const thresholds = new Map()
  function threshold(type, years) {
    const key = type + years
    if (!thresholds.has(key)) thresholds.set(key, findThreshold(type, years))
    return thresholds.get(key)
  }

  function isFullCompulsory(day) {
    return periods.some(p => p.fullCompulsory && p.from <= day && day < p.until && !p.needsReview)
  }

  function insuranceAt(day) {
    const period = periods.find(p => p.from <= day && day < p.until)
    if (period?.needsReview) return 'unknown'
    return period?.credit?.zd ? 'active' : 'no-active-period'
  }

  function evidenceAt(day) {
    return periods.some(p => p.evidence === 'hypothetical' && p.from < day) ||
      purchases.some(p => p.date <= day && p.evidence === 'hypothetical')
  }

  return { snapshot, periods, purchases, uncertainty, unitsAt, threshold, isFullCompulsory, insuranceAt, evidenceAt }
}
