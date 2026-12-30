import { addDays, addMonths, compareDates, maxDate, remainingTime } from './calendar.js'
import { scheduleAt } from './rules.js'

export function state(status, reason, extra = {}) {
  return { status, ...(reason ? { reason } : {}), ...extra }
}

export function minAge(birthDate, months) {
  const date = addMonths(birthDate, months)
  const leapReview = birthDate.endsWith('-02-29') && date.endsWith('-02-28')
  return { date, legalLater: leapReview ? addDays(date, 1) : date }
}

function paths(row, catalog, early) {
  if (early) {
    return row.ageEarly == null ? [] : [['early', row.ageEarly, 'pd', catalog.thresholds.longService]]
  }
  return [['A', row.ageA, 'zd', catalog.thresholds.minimumZD],
    ['B', row.ageB, row.bService, catalog.thresholds.longService]]
}

function candidates(input, timeline, catalog, early, altLeap, floor = catalog.dates.modern, rejected = null) {
  const confirmed = []
  let firstPossible = null
  for (const row of catalog.annual) {
    for (const [path, ageMonths, service, needed] of paths(row, catalog, early)) {
      const threshold = timeline.threshold(service, needed)
      if (!threshold) {
        rejected?.push({ path, schedule: row.id, reason: 'unreached-service', service, requiredYears: needed })
        continue
      }
      const age = minAge(input.birthDate, ageMonths)
      const minimum = maxDate(row.from, altLeap ? age.legalLater : age.date, floor)
      const date = maxDate(minimum, threshold.date)
      const possible = threshold.exact ? date : maxDate(minimum, threshold.earliest ?? minimum)
      if (!row.until || possible < row.until) {
        if (!firstPossible || possible < firstPossible) firstPossible = possible
      }
      if (row.until && date >= row.until) {
        rejected?.push({ path, schedule: row.id, candidate: date, reason: 'after-schedule-end' })
        continue
      }
      const rule = path === 'early' ? 'early' : path === 'A' ? 'retirementA'
        : service === 'pd' ? 'retirementB2035' : 'retirementB'
      confirmed.push({ date, path, rule, schedule: row.id, service, needed, ageMonths })
    }
  }
  return { confirmed: confirmed.sort((a, b) => compareDates(a.date, b.date)), firstPossible }
}

export function eligibility(input, timeline, catalog, trace, transition) {
  const rejectedOld = []
  const rejectedEarly = []
  const oldAge = candidates(input, timeline, catalog, false, false, catalog.dates.modern, rejectedOld)
  const laterOldAge = candidates(input, timeline, catalog, false, true)
  const earlyAge = candidates(input, timeline, catalog, true, false, catalog.dates.modern, rejectedEarly)
  const laterEarlyAge = candidates(input, timeline, catalog, true, true)
  const previousHist = input.transition?.confirmedFirstDate
  const possiblePreviousRegime = addMonths(input.birthDate, 60 * 12) < catalog.dates.modern
  const flagged = input.transition?.conditionsMetBy2025
  const oldPdbd = timeline.threshold('pdbd', catalog.thresholds.longService)
  const oldPd = timeline.threshold('pd', catalog.thresholds.longService)
  const oldZd = timeline.threshold('zd', catalog.thresholds.minimumZD)
  const mayHaveEarlier = (birthMonths, t) => t &&
    addMonths(input.birthDate, birthMonths) < catalog.dates.modern &&
    (t.date < catalog.dates.modern || !t.exact)
  const unresolvedHistory = flagged == null && possiblePreviousRegime &&
    (mayHaveEarlier(720, oldPd) || mayHaveEarlier(720, oldPdbd) || mayHaveEarlier(780, oldZd))

  function describe(normal, later) {
    const candidate = normal.confirmed[0]
    const alt = later.confirmed[0]
    if (input.specialConditions === 'unresolved' && input.scope !== 'standard-scenario') {
      return state('review', 'unresolved-special-conditions')
    }
    if (input.specialConditions == null) return state('missing-data', 'missing-special-conditions')
    if (unresolvedHistory && input.scope !== 'standard-scenario') return state('review', 'historical-eligibility-unconfirmed')
    if (timeline.uncertainty && (!candidate || timeline.uncertainty < candidate.date)) {
      return state('review', 'unclassified-period')
    }
    if (normal.firstPossible && normal.firstPossible <= input.through &&
      (!candidate || normal.firstPossible < candidate.date)) {
      const proven = alt && alt.date <= input.through ? alt : null
      return state('missing-data', 'earlier-date-unproven', proven ? {
        eligibleBy: proven.date,
        traceId: trace(proven.rule, proven.date, { schedule: proven.schedule, earlierDateUnproven: true }),
      } : {})
    }
    if (!candidate || candidate.date > input.through) return state('not-eligible', 'outside-evaluated-period')
    if (candidate.date !== alt?.date) {
      return state('review', 'leap-birthday-legal-date', {
        technicalCandidate: candidate.date,
        traceId: trace(candidate.rule, candidate.date, { schedule: candidate.schedule,
          technicalCandidate: candidate.date, legalDateUnconfirmed: true }),
      })
    }
    const { date, path, rule, schedule, ageMonths, service, needed } = alt
    const traceId = trace(rule, date, { schedule, path, requiredAgeMonths: ageMonths, service, requiredYears: needed,
      evaluatedFrom: catalog.dates.modern,
      alternative: path === 'early' ? null : oldAge.confirmed.find(c => c.path !== path) ?? null,
      rejected: (path === 'early' ? rejectedEarly : rejectedOld).filter(item => item.schedule <= schedule),
    })
    const hypothetical = input.scope === 'standard-scenario' || timeline.evidenceAt(date)
    return state(hypothetical ? 'scenario' : 'determined', null, {
      date, path, traceId, remaining: remainingTime(input.asOf, date), alreadyMet: date <= input.asOf,
      ...(input.scope === 'standard-scenario' ? { scope: 'excluding-special-conditions' } : {}),
    })
  }

  const personal = input.scope !== 'standard-scenario'
  const protectedHistory = personal && transition.status === 'outside-scope'
  const historicalReview = () => state('review', 'protected-previous-law-date-unproven', {
    traceId: transition.traceIds[0],
  })
  const starost = previousHist && personal
    ? state('determined', null, { date: previousHist, path: 'historical',
      traceId: trace('protection', previousHist, { evidence: 'confirmed-first-date' }),
      remaining: remainingTime(input.asOf, previousHist) })
    : protectedHistory ? historicalReview() : describe(oldAge, laterOldAge)
  let early = protectedHistory && !previousHist ? historicalReview() : describe(earlyAge, laterEarlyAge)
  if (early.date) {
    const oldAgeOnEarlyDate = eligibilityOn(input, timeline, catalog, early.date)
    const competingDate = starost.date ?? starost.eligibleBy
    if (oldAgeOnEarlyDate === 'yes' || (competingDate && competingDate <= early.date)) {
      early = state('not-eligible', 'old-age-has-priority', {
        traceId: trace('early', early.date, { competingDate: competingDate ?? early.date }),
      })
    } else if (oldAgeOnEarlyDate === 'review' ||
      (!starost.date && oldAge.firstPossible && oldAge.firstPossible <= early.date)) {
      early = state('review', 'concurrent-old-age-conditions-unconfirmed')
    }
  }
  return { starost, early }
}

export function eligibilityOn(input, timeline, catalog, date, early = false) {
  const row = scheduleAt(catalog, date)
  if (!row || date < timeline.snapshot.date) return 'review'
  if (timeline.uncertainty && timeline.uncertainty <= date) return 'review'
  let uncertain = false
  for (const [, months, type, years] of paths(row, catalog, early)) {
    const threshold = timeline.threshold(type, years)
    if (!threshold || threshold.date > date) continue
    const age = minAge(input.birthDate, months)
    if (age.legalLater <= date) return 'yes'
    if (age.date <= date) uncertain = true
  }
  return uncertain ? 'review' : 'no'
}

export function oldAgeOnOrAfter(input, timeline, catalog, floor) {
  const normal = candidates(input, timeline, catalog, false, false, floor)
  const first = normal.confirmed[0]
  const later = candidates(input, timeline, catalog, false, true, floor).confirmed[0]
  if (normal.firstPossible && normal.firstPossible <= input.through &&
    (!first || normal.firstPossible < first.date)) {
    return state('review', 'part-eligibility-date-unconfirmed')
  }
  if (first?.date !== later?.date || (timeline.uncertainty && (!first || timeline.uncertainty <= first.date))) {
    return state('review', 'part-eligibility-date-unconfirmed')
  }
  if (!first || first.date > input.through) return state('not-eligible', 'outside-evaluated-period')
  return state('determined', null, { date: first.date, schedule: first.schedule })
}
