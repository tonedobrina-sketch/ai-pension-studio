import { addMonths, durationOf, elapsed, isDate, isDuration, maxDate, minDate, splitDuration, unitsOf } from './calendar.js'
import { minAge, state } from './eligibility.js'
import { dates, requireInput } from './timeline.js'
import { scheduleAt } from './rules.js'

function bonusRuleAt(catalog, day) {
  if (day >= catalog.dates.transitionEnd) return 'bonus2035'
  if (day >= catalog.dates.modern) return 'bonus'
  return day >= catalog.dates.quartersEnd ? 'bonus2020' : 'bonus2019'
}

function bonusFacts(value, catalog) {
  const { maxMonths, oldMonths, oldRate, newMonths, newRate } = catalog.bonus
  requireInput(value && Number.isInteger(value.months) && value.months >= 0 &&
    value.months <= maxMonths && isDuration(splitDuration(value.months * 30)) &&
    Number.isSafeInteger(value.pointsBps) && value.pointsBps >= 0,
    'invalid-confirmed-bonus', 'bonus.confirmed')
  for (let oldBlocks = 0; oldBlocks <= Math.floor(value.months / oldMonths); oldBlocks += 1) {
    const remaining = value.months - oldBlocks * oldMonths
    if (remaining % newMonths === 0 && oldBlocks * oldRate + remaining / newMonths * newRate === value.pointsBps) {
      return { months: value.months, pointsBps: value.pointsBps }
    }
  }
  requireInput(false, 'invalid-confirmed-bonus', 'bonus.confirmed')
}

function merge(runs, from, until) {
  if (from >= until) return
  const last = runs.at(-1)
  if (last?.until === from) last.until = until
  else runs.push({ from, until })
}

function bonusRuns(timeline, first, after, from, until, cutover) {
  const result = []
  for (const period of timeline.periods) {
    if (!period.compulsory || !period.credit || period.needsReview) continue
    if (first && period.credit.pdbd) {
      merge(result, maxDate(period.from, first, from), minDate(period.until, cutover, until))
    }
    if (after && period.credit.pd) {
      merge(result, maxDate(period.from, after, cutover, from), minDate(period.until, until))
    }
  }
  return result
}

function accumulate(runs, historical, validatedInterruptedAccrual, catalog) {
  const config = catalog.bonus
  const counts = { months: 0, pointsBps: 0 }
  let timeLeft = config.maxMonths * 30
  let carry = 0
  for (const [index, run] of runs.entries()) {
    if (timeLeft === 0) break
    if (carry && index > 0 && runs[index - 1].from < catalog.dates.modern && !validatedInterruptedAccrual) {
      return state('review', 'historical-interrupted-bonus', { known: counts })
    }
    let unvaluedFrom = run.from
    const oldEnd = minDate(run.until, catalog.dates.quartersEnd)
    if (historical && run.from < oldEnd) {
      const previousLength = elapsed(run.from, oldEnd)
      // A quarter has to have elapsed on the calendar, including at month end.
      const quarters = Math.min(Math.floor(timeLeft / (config.oldMonths * 30)),
        Math.floor(previousLength.months / config.oldMonths))
      const months = quarters * config.oldMonths
      counts.months += months
      counts.pointsBps += quarters * config.oldRate
      timeLeft -= months * 30
      if (!timeLeft) break
      unvaluedFrom = addMonths(run.from, months)
      if (run.until <= catalog.dates.quartersEnd && index < runs.length - 1 && unvaluedFrom < oldEnd) {
        return state('review', 'historical-interrupted-bonus', { known: counts })
      }
    }
    if (catalog.dates.quartersEnd < run.until) {
      // A continuous block keeps its original calendar anchor across legal cutovers.
      const start = historical ? unvaluedFrom : maxDate(unvaluedFrom, catalog.dates.quartersEnd)
      const units = durationOf(start, run.until)
      const total = Math.min(timeLeft, carry + units)
      const halfYears = Math.floor(total / (config.newMonths * 30))
      const months = halfYears * config.newMonths
      counts.months += months
      counts.pointsBps += halfYears * config.newRate
      timeLeft -= months * 30
      carry = total - months * 30
    }
  }
  return state('determined', null, counts)
}

export function earnedBonus(input, timeline, date, catalog, trace) {
  const evidence = input.bonus ?? {}
  dates(evidence, ['oldEligibilityDate'], 'bonus')
  const reported = evidence.confirmed
  if (reported) {
    dates(reported, ['through'], 'bonus.confirmed')
    requireInput(isDate(reported.through), 'missing-bonus-cutoff', 'bonus.confirmed.through')
  }
  const reportedFacts = reported ? bonusFacts(reported, catalog) : null
  const confirmed = reported?.through <= date ? reported : null
  const previous = confirmed ? reportedFacts : { months: 0, pointsBps: 0 }
  if (evidence.unresolvedHistory === true) {
    return state('review', 'historical-interrupted-bonus', { known: previous,
      traceId: trace(bonusRuleAt(catalog, date), date, { known: previous, unresolvedHistory: true }) })
  }

  const cutover = catalog.dates.transitionEnd
  const pdbd40 = timeline.threshold('pdbd', catalog.thresholds.longService)
  const pd40 = timeline.threshold('pd', catalog.thresholds.longService)
  const old = pdbd40?.date < catalog.dates.modern
  let priorStart = pdbd40?.date ?? null
  if (old && evidence.oldEligibilityDate) {
    requireInput(evidence.oldEligibilityDate >= pdbd40.date || !pdbd40.exact,
      'old-eligibility-before-threshold', 'bonus.oldEligibilityDate')
    priorStart = evidence.oldEligibilityDate
  }
  const afterStart = pd40 ? maxDate(pd40.date, cutover) : null
  const historical = evidence.eligible161_3 === true
  const start = timeline.snapshot.date
  if (previous.months === catalog.bonus.maxMonths || confirmed?.through === date) {
    return state('determined', null, { ...previous,
      traceId: trace(bonusRuleAt(catalog, date), date, { ...previous, confirmedThrough: confirmed.through }),
    })
  }
  if (confirmed?.through < start) {
    return state('missing-data', 'bonus-history-gap', { known: previous })
  }

  if (timeline.uncertainty && timeline.uncertainty < date) {
    return state('review', 'unclassified-bonus-period', { known: previous })
  }
  const longService = catalog.thresholds.longService * 360
  const oldOrModernUnproven = pdbd40 && !pdbd40.exact && pdbd40.date >= catalog.dates.modern &&
    !(pd40?.exact && pd40.date >= catalog.dates.modern)
  if (oldOrModernUnproven &&
    (unitsOf(timeline.snapshot.pdbd) > longService ||
      bonusRuns(timeline, pdbd40.date, null, start, date, cutover).length > 0)) {
    return state('missing-data', 'bonus-regime-unconfirmed', { known: previous })
  }
  if (old && !evidence.oldEligibilityDate && priorStart < date) {
    return state('missing-data', 'old-bonus-start-unconfirmed', { known: previous })
  }
  const openingGap = (priorStart && priorStart <= start && unitsOf(timeline.snapshot.pdbd) > longService) ||
    (afterStart && afterStart <= start && unitsOf(timeline.snapshot.pd) > longService)
  if (openingGap) {
    return state('missing-data', 'bonus-opening-history-unconfirmed', { known: previous })
  }
  if (priorStart && priorStart < catalog.dates.quartersEnd && !historical) {
    return state('review', 'historical-bonus-qualification-unconfirmed', { known: previous })
  }

  const calculateThrough = through => {
    const runs = bonusRuns(timeline, priorStart, afterStart, start, through, cutover)
    return accumulate(runs, historical, evidence.confirmedInterruptedAccrual === true, catalog)
  }
  if (confirmed) {
    // An authoritative subtotal describes completed blocks, not the pending balance.
    // Use the history only when it independently accounts for that subtotal.
    const reconstructed = calculateThrough(confirmed.through)
    if (reconstructed.status !== 'determined' || reconstructed.months !== previous.months ||
      reconstructed.pointsBps !== previous.pointsBps) {
      return state('review', 'bonus-cutoff-remainder-unconfirmed', { known: previous })
    }
  }
  const runs = bonusRuns(timeline, priorStart, afterStart, start, date, cutover)
  const result = accumulate(runs, historical, evidence.confirmedInterruptedAccrual === true, catalog)
  if (result.status !== 'determined') {
    return { ...result, traceId: trace(bonusRuleAt(catalog, date), date, {
      known: result.known, unresolvedHistory: true,
    }) }
  }
  const { months, pointsBps } = result
  const sources = []
  if (historical && priorStart && priorStart < catalog.dates.quartersEnd) {
    sources.push(trace('bonus2019', priorStart, { carriedUnvaluedService: true }))
    if (date > catalog.dates.quartersEnd) {
      sources.push(trace('bonus2020', catalog.dates.quartersEnd, { historicalTransition: true }))
    }
  }
  if (old) sources.push(trace('bonusOld', date, { qualifiedFrom: priorStart }))
  if (date >= cutover && runs.some(run => run.from < cutover && run.until > catalog.dates.modern)) {
    sources.push(trace('bonus', catalog.dates.modern, { precedingAccrualRegime: true }))
  }
  const traceId = trace(bonusRuleAt(catalog, date), date, { months, pointsBps, sources, periods: runs,
    ...(confirmed ? { confirmedThrough: confirmed.through, previous } : {}),
    ...(reported && !confirmed ? { laterConfirmedThrough: reported.through } : {}) })
  return state('determined', null, { months, pointsBps, traceId })
}

function permittedPurpose(entry, catalog, path) {
  requireInput(entry && typeof entry === 'object', 'invalid-allowance', path)
  requireInput(typeof entry.eligible === 'boolean', 'unconfirmed-allowance', path)
  if (!entry.previous) return entry.eligible
  const first = entry.previous
  dates(first, ['recognizedFrom', 'decisionDate'], path + '.previous')
  requireInput(isDate(first.recognizedFrom) && ['age-reduction', 'increase'].includes(first.purpose),
    'invalid-purpose-history', path + '.previous')
  return entry.eligible && (first.recognizedFrom < catalog.dates.modern || first.purpose === 'increase')
}

export function allowancePoints(allowances, kind, catalog, date, trace) {
  if (kind === 'part') {
    return { childBps: 0, militaryBps: 0, traceId: trace('part', date, { allowanceBps: 0 }) }
  }
  const children = allowances?.children ?? []
  requireInput(Array.isArray(children), 'invalid-allowances', 'allowances.children')
  const ids = new Set()
  let childBps = 0
  children.forEach((child, i) => {
    const path = 'allowances.children.' + i
    requireInput(child && typeof child.id === 'string' && child.id.length > 0 && !ids.has(child.id),
      'invalid-child-reference', path)
    ids.add(child.id)
    if (permittedPurpose(child, catalog, path)) childBps += catalog.childRate
  })
  let militaryBps = 0
  if (allowances?.military) {
    const military = allowances.military
    requireInput(Number.isSafeInteger(military.months) && military.months >= 0 && military.months <= 1200,
      'invalid-military-duration', 'allowances.military.months')
    if (permittedPurpose(military, catalog, 'allowances.military')) {
      militaryBps = catalog.militaryRates.find(([months]) => military.months >= months)[1]
    }
  }
  return { childBps, militaryBps, traceId: trace('purpose', date, {
    childBps, militaryBps,
    sources: [trace('child', date, { childBps }), trace('military', date, { militaryBps })],
  }) }
}

export function earlyPenalty(birthDate, date, catalog, trace) {
  const schedule = scheduleAt(catalog, date)
  const target = minAge(birthDate, schedule.ageA)
  if (target.date !== target.legalLater) return state('review', 'leap-birthday-legal-date')
  const missing = date < target.date ? elapsed(date, target.date) : { months: 0, days: 0 }
  const months = missing.months + (missing.days > 0 ? 1 : 0)
  const bps = months * schedule.penalty
  return state('determined', null, { missing, months, bps, target: target.date,
    traceId: trace('penalty', date, { schedule: schedule.id, months, bps, target: target.date }) })
}

export function valuation(input, catalog, trace, bonusTraceId) {
  requireInput(input && typeof input === 'object', 'missing-input', 'input')
  const { date, kind } = input
  requireInput(isDate(date), 'invalid-date', 'date')
  requireInput(['old-age', 'early', 'part'].includes(kind), 'invalid-valuation-kind', 'kind')
  const schedule = scheduleAt(catalog, date)
  if (!schedule || (kind === 'early' && schedule.ageEarly == null)) {
    return state('outside-scope', 'valuation-regime-unsupported')
  }
  requireInput(isDuration(input.pd), 'invalid-duration', 'pd')
  const bonus = bonusFacts(input.bonus, catalog)
  const redna = unitsOf(input.pd) - bonus.months * 30
  requireInput(redna >= catalog.thresholds.minimumZD * 360, 'insufficient-regular-service', 'pd')
  const extra = redna - catalog.thresholds.minimumZD * 360
  const years = Math.floor(extra / 360)
  const half = extra % 360 >= 180
  const regularBps = schedule.base + years * schedule.annual + (half ? schedule.half : 0)
  if (kind !== 'part' && (input.allowances?.military?.eligible === null ||
    (Array.isArray(input.allowances?.children) && input.allowances.children.some(child => child?.eligible === null)))) {
    return state('missing-data', 'allowance-eligibility-unconfirmed')
  }
  const perks = allowancePoints(input.allowances, kind, catalog, date, trace)
  const grossBps = regularBps + bonus.pointsBps + perks.childBps + perks.militaryBps
  let penalty = null
  if (kind === 'early') {
    requireInput(isDate(input.birthDate) && input.birthDate <= date, 'invalid-birth-date', 'birthDate')
    penalty = earlyPenalty(input.birthDate, date, catalog, trace)
    if (penalty.status !== 'determined') return penalty
  }
  const effectiveBps = { numerator: grossBps * (10000 - (penalty?.bps ?? 0)), denominator: 10000 }
  const sources = [perks.traceId, trace('assessment', date, { window: schedule.window })]
  if (input.remainder37_13 != null) {
    const { before, after } = input.remainder37_13
    requireInput(isDuration(before) && isDuration(after) && unitsOf(before) > 0 &&
      unitsOf(before) < 180 && unitsOf(before) + unitsOf(after) <= extra,
    'invalid-unvalued-remainder', 'remainder37_13')
    const combined = unitsOf(before) + unitsOf(after)
    sources.push(trace('remainder', date, { before: splitDuration(unitsOf(before)),
      after: splitDuration(unitsOf(after)), combinedMonths: Math.floor(combined / 30),
      alreadyIncludedInRegularService: true }))
  }
  if (penalty) sources.push(penalty.traceId)
  sources.push(bonusTraceId ?? trace(bonusRuleAt(catalog, date), date, { ...bonus, evidence: 'confirmed' }))
  const traceId = trace('regular', date, { schedule: schedule.id, regularBps, regularDuration: splitDuration(redna),
    grossBps, sources })
  return state('determined', null, { regularBps, bonusBps: bonus.pointsBps, bonusMonths: bonus.months,
    childBps: perks.childBps, militaryBps: perks.militaryBps, grossBps, effectiveBps,
    penalty, assessmentWindowYears: schedule.window, traceId })
}
