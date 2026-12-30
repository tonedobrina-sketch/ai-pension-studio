import { addDays, addMonths, elapsed, isDate, maxDate } from './calendar.js'
import { eligibilityOn, oldAgeOnOrAfter, state } from './eligibility.js'
import { dates, requireInput } from './timeline.js'

export function protectedRegime(transition, catalog, trace) {
  const metadata = transition ?? {}
  dates(metadata, ['proceedingStarted', 'confirmedFirstDate'], 'transition')
  requireInput(metadata.conditionsMetBy2025 == null || typeof metadata.conditionsMetBy2025 === 'boolean',
    'invalid-historical-flag', 'transition.conditionsMetBy2025')
  requireInput(!metadata.confirmedFirstDate || metadata.confirmedFirstDate < catalog.dates.modern,
    'invalid-historical-date', 'transition.confirmedFirstDate')
  const records = []
  const boundary = catalog.dates.modern
  if (metadata.proceedingStarted && metadata.proceedingStarted < boundary) records.push('159/1')
  if ((metadata.confirmedFirstDate || metadata.conditionsMetBy2025) && !records.length) records.push('160/1')
  if (metadata.purchase) {
    const purchase = metadata.purchase
    dates(purchase, ['requestDate', 'decisionDate'], 'transition.purchase')
    requireInput(purchase.purchaseId == null ||
      (typeof purchase.purchaseId === 'string' && purchase.purchaseId.length > 0),
      'invalid-protected-purchase-id', 'transition.purchase.purchaseId')
    if (purchase.requestDate < boundary && purchase.decisionDate > boundary && purchase.establishesEligibility === true) {
      records.push('160/3')
    }
  }
  if (!records.length) return state('not-detected', null, { provisions: [] })
  const ids = records.map(article => trace(article === '159/1' ? 'proceedings' : 'protection',
    boundary, { article, confirmedFirstDate: metadata.confirmedFirstDate ?? null }))
  return state('outside-scope', 'protected-previous-law', { provisions: records, traceIds: ids })
}

export function rightForAward(input, timeline, result, catalog, trace) {
  const award = input.award
  if (award == null) return { right: state('missing-data', 'missing-award-details'), payment: state('missing-data', 'missing-award-details') }
  dates(award, ['date', 'requestDate', 'lastInsuredDay', 'confirmedPaymentDate'], 'award')
  requireInput(isDate(award.date) && ['old-age', 'early'].includes(award.kind), 'invalid-award', 'award')
  const conditions = award.kind === 'early' ? result.early : result.starost
  const knownBy = conditions.date ?? conditions.eligibleBy
  const hypothetical = conditions.status === 'scenario' || input.mode === 'hypothetical' || award.hypothetical === true
  const status = hypothetical ? 'scenario' : 'determined'
  function unavailable(kind, reason) {
    return { right: state(kind, reason), payment: state(kind, reason) }
  }
  if (!knownBy || knownBy > award.date || award.date > input.through) {
    const status = ['review', 'missing-data'].includes(conditions.status) ? conditions.status : 'not-eligible'
    return unavailable(status, 'award-conditions-unproven')
  }
  if (award.kind === 'early' && result.starost.date && result.starost.date <= award.date) {
    return unavailable('not-eligible', 'old-age-has-priority-at-award')
  }
  if (timeline.uncertainty && timeline.uncertainty <= award.date) {
    return unavailable('review', 'unclassified-period-at-award')
  }
  const oldAgeAtAward = eligibilityOn(input, timeline, catalog, award.date)
  if (award.kind === 'early' && oldAgeAtAward === 'yes') {
    return unavailable('not-eligible', 'old-age-has-priority-at-award')
  }
  const criteriaAtAward = award.kind === 'early' ? eligibilityOn(input, timeline, catalog, award.date, true) : oldAgeAtAward
  if (criteriaAtAward !== 'yes' || (award.kind === 'early' && oldAgeAtAward === 'review')) {
    return unavailable('review', 'award-date-regime-needs-confirmation')
  }
  if (award.endedInsurance !== true || !award.lastInsuredDay) {
    return unavailable('missing-data', 'end-of-compulsory-insurance-unproven')
  }
  const dayAfter = addDays(award.lastInsuredDay, 1)
  const insuredAfterEnd = timeline.periods.some(period => period.credit?.zd &&
    period.from <= award.date && period.until > dayAfter)
  if (dayAfter > award.date || insuredAfterEnd || timeline.insuranceAt(award.date) === 'active') {
    return unavailable('not-eligible', 'compulsory-insurance-continues')
  }
  const right = state(status, null, { date: award.date, traceId: trace('recognition', award.date,
    { lastInsuredDay: award.lastInsuredDay, eligibleBy: knownBy, conditions: conditions.traceId }) })
  if (!award.requestDate) return { right, payment: state('missing-data', 'missing-claim-date') }

  let branch
  let paymentDate
  if (award.requestDate <= award.lastInsuredDay && dayAfter >= award.date) {
    branch = '111/1'
    paymentDate = dayAfter
  } else if (award.requestDate > award.lastInsuredDay && (award.confirmedPaymentDate || award.noRetroactiveClaim === true)) {
    branch = '111/2'
    const firstNextMonth = addMonths(award.requestDate.slice(0, 7) + '-01', 1)
    if (award.confirmedPaymentDate) {
      requireInput(award.confirmedPaymentDate >= maxDate(award.date, addMonths(firstNextMonth, -6)) &&
        award.confirmedPaymentDate <= maxDate(firstNextMonth, award.date), 'unconfirmed-payment-period', 'award.confirmedPaymentDate')
      paymentDate = award.confirmedPaymentDate
    } else {
      paymentDate = maxDate(firstNextMonth, award.date)
    }
  } else {
    return { right, payment: state('review', 'payment-start-needs-confirmation') }
  }
  return { right, payment: state(status, null, {
    date: paymentDate, traceId: trace('payment', paymentDate, { branch, right: right.traceId }),
  }) }
}

export function partPension(input, timeline, eligibility, catalog, trace) {
  const request = input.part
  if (request == null) return state('not-requested', null)
  dates(request, ['requestDate', 'confirmedEligibilityDate', 'establishedFrom'], 'part')
  if (request.reentryAfterFullPension === true) {
    const old = request.previousLaw === true
    return state('outside-scope', 'reentry-after-full-pension', {
      ...(old ? { childBps: 0, militaryBps: 0 } : {}),
      traceId: trace(old ? 'reentry' : 'part', input.asOf, { separateFeature: true }),
    })
  }
  if (!request.requestDate) return state('not-requested', 'missing-part-application')
  if (request.establishedFrom) {
    requireInput(Number.isInteger(request.establishedBasisBps) && request.establishedBasisBps >= 0 &&
      request.establishedBasisBps <= 30000, 'missing-established-basis', 'part.establishedBasisBps')
    requireInput(request.establishedFrom > request.requestDate, 'invalid-established-start', 'part.establishedFrom')
  }
  const eligible = request.confirmedEligibilityDate ?? eligibility.starost.date
  if (!request.establishedFrom && (!eligible || (eligible < catalog.dates.modern && !request.confirmedEligibilityDate))) {
    return state('review', 'old-age-eligibility-for-part-unconfirmed')
  }
  if (!request.establishedFrom && input.scope === 'standard-scenario') {
    return state('review', 'part-requires-personal-eligibility')
  }
  const floor = request.establishedFrom ?? maxDate(addDays(request.requestDate, 1), eligible)
  let firstPossible = floor
  if (!request.establishedFrom && !request.confirmedEligibilityDate) {
    const supported = oldAgeOnOrAfter(input, timeline, catalog, floor)
    if (!supported.date) return supported
    firstPossible = supported.date
  }
  if (firstPossible > input.through) return state('not-eligible', 'outside-evaluated-period')
  if (firstPossible < timeline.snapshot.date) return state('missing-data', 'part-insurance-history-missing')
  const insured = timeline.periods.filter(period =>
    period.fullCompulsory && !period.needsReview && period.until > firstPossible)
  const startingPeriod = insured.find(period => period.from <= firstPossible && firstPossible < period.until)
  if (!startingPeriod && !request.establishedFrom) {
    return state('review', 'full-insurance-at-part-start-unconfirmed')
  }

  const used = request.priorPaidMonths ?? 0
  requireInput(Number.isInteger(used) && used >= 0 && used <= catalog.part.maxMonths,
    'invalid-part-history', 'part.priorPaidMonths')
  let remaining = catalog.part.maxMonths - used
  let laterFrom = remaining === 0 ? firstPossible : null
  const knownRuns = []
  for (const period of insured) {
    const from = maxDate(firstPossible, period.from)
    const previous = knownRuns.at(-1)
    if (previous?.until === from) previous.until = period.until
    else knownRuns.push({ from, until: period.until })
  }
  for (const [i, run] of knownRuns.entries()) {
    if (laterFrom) break
    const duration = elapsed(run.from, run.until)
    if (duration.months >= remaining) {
      const last = addMonths(run.from, remaining)
      laterFrom = last < run.until ? last : knownRuns[i + 1]?.from ?? null
      break
    }
    if (duration.days > 0 && knownRuns[i + 1]) {
      return state('review', 'partial-part-payment-history-unconfirmed', { startDate: firstPossible })
    }
    remaining -= duration.months
  }
  const running = input.asOf >= firstPossible && timeline.isFullCompulsory(input.asOf)
  const phase = input.asOf < firstPossible ? 'scheduled' : !running ? 'not-paying'
    : laterFrom && input.asOf >= laterFrom ? '20-percent' : '40-percent'
  const hypothetical = timeline.evidenceAt(firstPossible) || input.mode === 'hypothetical'
  return state(hypothetical ? 'scenario' : 'determined', null, {
    startDate: firstPossible, phase, laterFrom,
    sharePercent: !running ? null : phase === '20-percent' ? catalog.part.later : catalog.part.initial,
    childBps: 0, militaryBps: 0,
    basisBps: request.establishedFrom ? request.establishedBasisBps : null,
    traceId: trace('part', firstPossible, { eligible, application: request.requestDate, phase,
      establishedBasis: request.establishedFrom ? request.establishedBasisBps : null, laterFrom, used }),
  })
}
