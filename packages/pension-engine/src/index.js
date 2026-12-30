import { addMonths, isDate, splitDuration, yearOf } from './calendar.js'
import { partPension, protectedRegime, rightForAward } from './claims.js'
import { eligibility, state } from './eligibility.js'
import { CONTRACT_VERSION, DEFAULT_CATALOG, PACKAGE_VERSION, deepFreeze, scheduleAt } from './rules.js'
import { InputError, TYPES, buildTimeline, dates, requireInput } from './timeline.js'
import { earnedBonus, valuation } from './valuation.js'

export { DEFAULT_CATALOG, CONTRACT_VERSION, PACKAGE_VERSION }
export { addMonths as addCalendarMonths } from './calendar.js'

const registeredCatalogs = new Map()

function orderedJSON(value) {
  if (Array.isArray(value)) return value.map(orderedJSON)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, orderedJSON(value[key])]))
  }
  return value
}

function catalogChanges(previous, current, path, changes) {
  if (previous === current) return
  if (previous && current && typeof previous === 'object' && typeof current === 'object' &&
    Array.isArray(previous) === Array.isArray(current)) {
    const keys = Object.keys(current).sort()
    if (Object.keys(previous).length === keys.length && keys.every(key => Object.hasOwn(previous, key))) {
      for (const key of keys) catalogChanges(previous[key], current[key], [...path, key], changes)
      return
    }
  }
  changes.push({ path, value: orderedJSON(current) })
}

function identifyCatalog(catalog, expectedContent) {
  const { version, ...definition } = catalog
  const { version: baseline, ...defaultDefinition } = DEFAULT_CATALOG
  const changes = []
  catalogChanges(defaultDefinition, definition, [], changes)
  // Keep an exact, portable content identifier even across two separate runtimes.
  const identity = JSON.stringify([baseline, changes])
  if (expectedContent != null && identity !== expectedContent) {
    throw new TypeError('rule-catalog-content-mismatch')
  }
  const registered = registeredCatalogs.get(version)
  if ((version === baseline && changes.length) || (registered != null && registered !== identity)) {
    throw new TypeError('conflicting-rule-catalog-version')
  }
  registeredCatalogs.set(version, identity)
  return identity
}

function nonnegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0
}

function sameShapeRule(rule, key) {
  return rule?.id === key && typeof rule.version === 'string' &&
    rule.status === 'approved' && typeof rule.article === 'string' &&
    typeof rule.url === 'string' && rule.url.startsWith('https://') &&
    (rule.effectiveFrom === null || isDate(rule.effectiveFrom)) &&
    (rule.effectiveUntil === null ||
      (isDate(rule.effectiveUntil) && (!rule.effectiveFrom || rule.effectiveUntil > rule.effectiveFrom)))
}

export function createPensionEngine(snapshot = DEFAULT_CATALOG, { expectedCatalogContent } = {}) {
  const catalog = deepFreeze(JSON.parse(JSON.stringify(snapshot)))
  validateCatalog(catalog)
  const versions = Object.freeze({ contract: CONTRACT_VERSION, engine: PACKAGE_VERSION,
    catalog: catalog.version, specification: catalog.specification,
    catalogContent: identifyCatalog(catalog, expectedCatalogContent) })
  return Object.freeze({
    calculate: input => operation(catalog, versions, (trace) => calculate(input, catalog, trace)),
    assessRate: input => operation(catalog, versions, (trace) => valuation(input, catalog, trace)),
    describeAssessmentWindow: input => operation(catalog, versions, (trace) => assessmentWindow(input, catalog, trace)),
  })
}

function validateRuleWindow(rule, from, until) {
  const startsLate = rule.effectiveFrom && (from == null || rule.effectiveFrom > from)
  const endsEarly = rule.effectiveUntil && (until == null || rule.effectiveUntil < until)
  if (startsLate || endsEarly) throw new TypeError('invalid-rule-catalog-window: ' + rule.id)
}

function validateCatalog(catalog) {
  const expected = Object.keys(DEFAULT_CATALOG.rules)
  if (!catalog || typeof catalog.version !== 'string' || !catalog.version ||
    typeof catalog.specification !== 'string' || !expected.every(key => sameShapeRule(catalog.rules?.[key], key))) {
    throw new TypeError('invalid-rule-catalog')
  }
  const { annual, dates, thresholds, bonus, part } = catalog
  if (!dates || ![dates.quartersEnd, dates.modern, dates.transitionEnd].every(isDate) ||
    !(dates.quartersEnd < dates.modern && dates.modern < dates.transitionEnd) ||
    !Array.isArray(annual) || annual.length === 0 || annual[0]?.from !== dates.modern ||
    annual.at(-1)?.until !== null || new Set(annual.map(row => row?.id)).size !== annual.length) {
    throw new TypeError('invalid-rule-catalog-periods')
  }
  for (const [i, row] of annual.entries()) {
    if (!row || row.status !== 'approved' || !row.id || !row.version || !isDate(row.from) ||
      (row.until !== null && (!isDate(row.until) || row.until <= row.from)) ||
      (i > 0 && annual[i - 1].until !== row.from) ||
      !['pdbd', 'pd'].includes(row.bService) ||
      !['ageA', 'ageB', 'base', 'annual', 'half', 'window'].every(key => nonnegativeInteger(row[key]) && row[key] > 0) ||
      (row.ageEarly === null ? row.penalty !== null :
        !nonnegativeInteger(row.ageEarly) || !nonnegativeInteger(row.penalty))) {
      throw new TypeError('invalid-rule-catalog-periods')
    }
    const applicable = ['service', 'purchase', 'regular', 'assessment', 'retirementA', 'recognition', 'payment',
      'child', 'military', 'purpose', 'part', 'remainder', 'proceedings', 'protection', 'reentry',
      row.bService === 'pd' ? 'retirementB2035' : 'retirementB']
    if (row.ageEarly != null) applicable.push('early', 'penalty')
    for (const id of applicable) validateRuleWindow(catalog.rules[id], row.from, row.until)
  }
  validateRuleWindow(catalog.rules.bonus2019, null, dates.quartersEnd)
  validateRuleWindow(catalog.rules.bonus2020, dates.quartersEnd, dates.modern)
  validateRuleWindow(catalog.rules.bonusOld, null, null)
  validateRuleWindow(catalog.rules.bonus, dates.modern, dates.transitionEnd)
  validateRuleWindow(catalog.rules.bonus2035, dates.transitionEnd, null)
  if (![thresholds?.minimumZD, thresholds?.longService, thresholds?.purchaseMonths,
    bonus?.maxMonths, bonus?.oldMonths, bonus?.oldRate, bonus?.newMonths, bonus?.newRate,
    part?.initial, part?.later, part?.maxMonths, catalog.childRate].every(value => nonnegativeInteger(value) && value > 0) ||
    !validBands(catalog.militaryRates) || !validBands(catalog.exclusionBands)) {
    throw new TypeError('invalid-rule-catalog-values')
  }
}

function validBands(bands) {
  return Array.isArray(bands) && bands.at(-1)?.[0] === 0 &&
    bands.every(([threshold, value], index) => nonnegativeInteger(threshold) &&
      nonnegativeInteger(value) && (index === 0 || threshold < bands[index - 1][0]))
}

function operation(catalog, versions, execute) {
  const traceEntries = []
  const trace = (ruleId, on, detail) => {
    const id = traceEntries.length
    const schedule = detail?.schedule ? catalog.annual.find(item => item.id === detail.schedule) : null
    traceEntries.push({
      id, rule: catalog.rules[ruleId], on, detail,
      ...(schedule ? { schedule: { id: schedule.id, version: schedule.version, from: schedule.from, until: schedule.until } } : {}),
    })
    return id
  }
  try {
    const result = execute(trace)
    return { versions, ...result, trace: traceEntries }
  } catch (error) {
    if (error instanceof InputError) {
      return { versions, status: 'invalid-input', issues: [{ code: error.code, path: error.path }], trace: [] }
    }
    throw error
  }
}

function assessmentWindow(input, catalog, trace) {
  requireInput(input && isDate(input.date), 'invalid-date', 'date')
  const schedule = scheduleAt(catalog, input.date)
  if (!schedule) return state('outside-scope', 'valuation-regime-unsupported')
  const years = input.confirmedUsableYears
  if (years != null) requireInput(nonnegativeInteger(years), 'invalid-qualifying-years', 'confirmedUsableYears')
  const used = years == null ? null : Math.min(years, schedule.window)
  const excluded = used == null ? null : catalog.exclusionBands.find(([min]) => used >= min)[1]
  return state('determined', null, {
    windowYears: schedule.window, yearsBeforeExclusion: used, excludedYears: excluded,
    yearsAfterExclusion: used == null ? null : used - excluded,
    traceId: trace('assessment', input.date, { schedule: schedule.id, used, excluded }),
  })
}

function checkInput(input, catalog) {
  requireInput(input && typeof input === 'object', 'missing-input', 'input')
  requireInput(input.contractVersion == null || input.contractVersion === CONTRACT_VERSION,
    'contract-version-mismatch', 'contractVersion')
  requireInput(input.rulesVersion === catalog.version, 'rules-version-mismatch', 'rulesVersion')
  dates(input, ['birthDate', 'asOf', 'through'], 'input')
  requireInput(isDate(input.birthDate) && isDate(input.asOf) && isDate(input.through) &&
    input.birthDate <= input.asOf && input.asOf <= input.through &&
    input.through >= catalog.dates.modern && yearOf(input.through) <= 9900,
  'invalid-evaluation-period', 'input.through')
  requireInput(['confirmed', 'hypothetical'].includes(input.mode), 'missing-scenario-mode', 'mode')
  requireInput(input.scope == null || ['personal', 'standard-scenario'].includes(input.scope),
    'invalid-scope', 'scope')
  requireInput(input.specialConditions == null || ['none', 'unresolved'].includes(input.specialConditions),
    'invalid-special-conditions', 'specialConditions')
}

function calculate(input, catalog, trace) {
  checkInput(input, catalog)
  const transition = protectedRegime(input.transition, catalog, trace)
  const recognizedFirst = input.transition?.confirmedFirstDate
  requireInput(!recognizedFirst || (recognizedFirst >= input.birthDate && recognizedFirst <= input.asOf),
    'invalid-historical-date', 'transition.confirmedFirstDate')
  const timeline = buildTimeline(input, catalog.thresholds.purchaseMonths, {
    modernFrom: catalog.dates.modern,
    purchaseDate: transition.provisions.includes('160/3') ? input.transition.purchase.requestDate : null,
    purchaseId: input.transition?.purchase?.purchaseId,
    proceedingDate: transition.provisions.includes('159/1') ? input.transition.proceedingStarted : null,
  })
  const datesOfThresholds = {
    zd15: timeline.threshold('zd', catalog.thresholds.minimumZD),
    pd40: timeline.threshold('pd', catalog.thresholds.longService),
    pdbd40: timeline.threshold('pdbd', catalog.thresholds.longService),
  }
  const thresholdFacts = Object.fromEntries(Object.entries(datesOfThresholds).map(([key, record]) => {
    if (record && record.date > input.through) return [key, null]
    const uncertain = record && timeline.uncertainty && timeline.uncertainty < record.date
    const entry = uncertain ? { ...record, exact: false, status: 'review' } : record
    return [key, entry ? { ...entry, traceId: trace('service', entry.date, {
      key, exact: entry.exact, ...(entry.earliest ? { earliest: entry.earliest } : {}),
    }) } : null]
  }))
  const outcomes = eligibility(input, timeline, catalog, trace, transition)
  const award = input.award
  // An already-awarded historical branch is never silently valued under the new schedule.
  const protectedClaim = transition.status === 'outside-scope' && award?.regime !== 'modern'
  const blockedReason = input.part?.reentryAfterFullPension === true ? 'reentry-after-full-pension'
    : protectedClaim ? 'protected-previous-law'
      : input.scope === 'standard-scenario' ? 'standard-scenario-only' : null
  const publicPension = blockedReason
    ? { right: state('outside-scope', blockedReason), payment: state('outside-scope', blockedReason) }
    : rightForAward(input, timeline, outcomes, catalog, trace)
  const effectiveDate = publicPension.right.date
  const valuationDate = effectiveDate ?? input.asOf
  const accrual = earnedBonus(input, timeline, valuationDate, catalog, trace)
  const part = partPension(input, timeline, outcomes, catalog, trace)
  if (!blockedReason && part.basisBps == null && part.startDate && part.startDate >= catalog.dates.modern &&
    part.startDate <= input.through && part.status !== 'review') {
    const partBonus = part.startDate === valuationDate ? accrual : earnedBonus(input, timeline, part.startDate, catalog, trace)
    if (partBonus.status === 'determined') {
      const basis = valuation({ date: part.startDate, kind: 'part',
        pd: splitDuration(timeline.unitsAt('pd', part.startDate)), bonus: partBonus }, catalog, trace, partBonus.traceId)
      if (basis.status === 'determined') {
        part.basisBps = basis.grossBps
        part.basisTraceId = basis.traceId
      }
    }
  }
  let rate = state(effectiveDate ? 'missing-data' : publicPension.right.status,
    effectiveDate ? 'valuation-date-or-right-unproven' : publicPension.right.reason)
  if (!blockedReason && effectiveDate) {
    rate = accrual.status === 'determined'
      ? valuation({ date: effectiveDate, kind: award.kind, birthDate: input.birthDate,
        pd: splitDuration(timeline.unitsAt('pd', effectiveDate)), bonus: accrual,
        allowances: input.allowances, remainder37_13: input.remainder37_13 }, catalog, trace, accrual.traceId)
      : accrual
    if (rate.status === 'determined' && publicPension.right.status === 'scenario') rate.status = 'scenario'
  }
  const service = Object.fromEntries(TYPES.map(type => [type, splitDuration(timeline.unitsAt(type, input.asOf))]))
  const firstPeriod = timeline.periods[0]
  const serviceTraceId = trace('service', input.asOf, {
    snapshotDate: timeline.snapshot.date, uncertaintyFrom: timeline.uncertainty,
    ...(firstPeriod?.from < timeline.snapshot.date ? { continuousFrom: firstPeriod.from } : {}),
    assumed: timeline.evidenceAt(input.asOf), totals: service,
    purchases: timeline.purchases.filter(purchase => purchase.date <= input.asOf)
      .map(purchase => ({ effective: purchase.date, duration: splitDuration(purchase.units),
        pdbd: purchase.pdbd, evidence: purchase.evidence,
        traceId: trace('purchase', purchase.date, { evidence: purchase.evidence }) })),
  })
  return {
    status: 'evaluated', scope: input.scope ?? 'personal', mode: input.mode, asOf: input.asOf, through: input.through,
    starost: outcomes.starost, early: outcomes.early,
    assumptions: {
      includesHypothetical: input.mode === 'hypothetical',
      specialConditionsExcluded: input.scope === 'standard-scenario',
      unclassifiedFrom: timeline.uncertainty,
    },
    thresholds: thresholdFacts, transition, ...publicPension, part, rate, accrual,
    serviceAtReference: {
      ...service,
      ...(timeline.uncertainty && timeline.uncertainty < input.asOf ? { recognizedOnly: true } : {}),
      traceId: serviceTraceId,
    },
  }
}

const defaultEngine = createPensionEngine()
export const calculatePension = defaultEngine.calculate
export const assessRate = defaultEngine.assessRate
export const describeAssessmentWindow = defaultEngine.describeAssessmentWindow
