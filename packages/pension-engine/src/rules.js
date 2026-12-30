const ZPIZ = 'https://pisrs.si/pregledPredpisa?id=ZAKO6280'
const NOVEL = 'https://pisrs.si/Pis.web/pregledPredpisa?sop=2025-01-3161'
export const RULES_VERSION = 'si-zpiz2o-1.0.0'
export const PACKAGE_VERSION = '1.0.1'
export const CONTRACT_VERSION = '1.0'

export function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze)
    Object.freeze(value)
  }
  return value
}

const source = (id, article, date = '2026-01-01', url = ZPIZ, projectSection) => ({
  id, version: '1.0', article, url, effectiveFrom: date,
  effectiveUntil: null, status: 'approved', specification: '1.0',
  publication: date && date >= '2026-01-01' ? 'Uradni list RS, št. 90/25' : null,
  legalInForceFrom: date && date >= '2026-01-01' ? '2025-12-03' : null,
  ...(projectSection ? { projectSection } : {}),
})

const rules = {
  calendar: source('calendar', '135', null, ZPIZ, '1. Vhodi in koledar'),
  service: source('service', '7/21–22, 129–135'),
  purchase: source('purchase', '136'),
  retirementA: source('retirementA', '27/1–2'),
  retirementB: source('retirementB', '27/4'),
  retirementB2035: source('retirementB2035', '27/3', '2035-01-01'),
  early: source('early', '7/30, 29'),
  penalty: source('penalty', '38'),
  proceedings: source('proceedings', '159/1', '2026-01-01', NOVEL),
  protection: source('protection', '160/1–3', '2026-01-01', NOVEL),
  recognition: source('recognition', '108/1–2'),
  payment: source('payment', '111/1–2'),
  regular: source('regular', '37/1, 37/3–11'),
  bonusOld: source('bonusOld', '37/12 in 161/3 ZPIZ-2O', null, ZPIZ, '3. Ugodnejše vrednotenje, B1'),
  bonus2019: source('bonus2019', '161/3', null, NOVEL, '3. Upravičena doba pred 2020'),
  bonus2020: source('bonus2020', '161/3', '2020-01-01', NOVEL, '3. Prehod v leto 2020'),
  bonus: source('bonus', '37/12', '2026-01-01'),
  bonus2035: source('bonus2035', '37/2', '2035-01-01'),
  remainder: source('remainder', '37/13'),
  child: source('child', '37/14'),
  military: source('military', '37/15'),
  purpose: source('purpose', '37/16–18', '2026-01-01', ZPIZ, '3. Dodatki in malus'),
  part: source('part', '39.a/1–5'),
  reentry: source('reentry', '161/4', '2026-01-01', NOVEL),
  assessment: source('assessment', '30/3–9'),
}
for (const id of ['retirementB', 'early', 'penalty', 'bonus']) rules[id].effectiveUntil = '2035-01-01'
rules.bonus2019.effectiveUntil = '2020-01-01'
rules.bonus2020.effectiveUntil = '2026-01-01'

const row = (year, ageA, ageB, penalty, base, annual, half, window) => ({
  id: 'schedule-' + year, version: '1.0', status: 'approved',
  from: year + '-01-01', until: year < 2035 ? (year + 1) + '-01-01' : null,
  ageA, ageB, penalty, base, annual, half, window,
  ageEarly: year < 2035 ? ageB : null,
  bService: year < 2035 ? 'pdbd' : 'pd',
})

// Ages in calendar months. Rates are hundredths of an odstotna točka.
const annual = [
  row(2026, 780, 720, 30, 2950, 136, 68, 24),
  row(2027, 780, 720, 30, 2950, 136, 68, 24),
  row(2028, 783, 723, 25, 3000, 139, 70, 26),
  row(2029, 786, 726, 25, 3000, 142, 71, 28),
  row(2030, 789, 729, 20, 3000, 145, 73, 30),
  row(2031, 792, 732, 20, 3000, 148, 74, 32),
  row(2032, 795, 735, 15, 3000, 151, 76, 34),
  row(2033, 798, 738, 15, 3000, 154, 77, 36),
  row(2034, 801, 741, 10, 3000, 157, 79, 38),
  row(2035, 804, 744, null, 3000, 160, 80, 40),
]

export const DEFAULT_CATALOG = deepFreeze({
  version: RULES_VERSION, specification: '1.0', rules, annual,
  dates: { modern: '2026-01-01', quartersEnd: '2020-01-01', transitionEnd: '2035-01-01' },
  thresholds: { minimumZD: 15, longService: 40, purchaseMonths: 36 },
  bonus: { maxMonths: 36, oldMonths: 3, oldRate: 100, newMonths: 6, newRate: 150 },
  childRate: 160,
  militaryRates: [[15, 200], [12, 160], [9, 120], [5, 80], [0, 0]],
  part: { initial: 40, later: 20, maxMonths: 36 },
  exclusionBands: [[40, 5], [37, 4], [34, 3], [31, 2], [28, 1], [0, 0]],
})

export function scheduleAt(catalog, date) {
  return catalog.annual.find(row => date >= row.from && (!row.until || date < row.until))
}
