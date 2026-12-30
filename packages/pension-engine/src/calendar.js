export function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= monthDays(year, month)
}

function monthDays(year, month) {
  if (month === 2) return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

export function yearOf(date) {
  return Number(date.slice(0, 4))
}

export function compareDates(a, b) {
  if (a === b) return 0
  return a < b ? -1 : 1
}

export const maxDate = (...dates) => dates.reduce((a, b) => a > b ? a : b)
export const minDate = (...dates) => dates.reduce((a, b) => a < b ? a : b)

export function addMonths(date, months) {
  if (!isDate(date) || !Number.isSafeInteger(months)) throw new RangeError('calendar-input')
  const [year, month, day] = date.split('-').map(Number)
  const target = year * 12 + month - 1 + months
  const y = Math.floor(target / 12)
  const m = target - y * 12 + 1
  if (y < 1 || y > 9999) throw new RangeError('calendar-range')
  return [String(y).padStart(4, '0'), String(m).padStart(2, '0'),
    String(Math.min(day, monthDays(y, m))).padStart(2, '0')].join('-')
}

const DAY_MS = 86400000
const timestamp = date => Date.parse(date + 'T00:00:00Z')
export function addDays(date, days) {
  const result = new Date(timestamp(date) + days * DAY_MS).toISOString().split('T')[0]
  if (!isDate(result)) throw new RangeError('calendar-range')
  return result
}

export function elapsed(from, to) {
  if (to < from) throw new RangeError('calendar-order')
  let months = (yearOf(to) - yearOf(from)) * 12 + Number(to.slice(5, 7)) - Number(from.slice(5, 7))
  if (addMonths(from, months) > to) months -= 1
  return { months, days: (timestamp(to) - timestamp(addMonths(from, months))) / DAY_MS }
}

export const splitDuration = units => ({
  years: Math.floor(units / 360),
  months: Math.floor(units / 30) % 12,
  days: units % 30,
})

export const unitsOf = d => d.years * 360 + d.months * 30 + d.days

export function isDuration(value) {
  return value != null && ['years', 'months', 'days'].every(key =>
    Number.isSafeInteger(value[key]) && value[key] >= 0) &&
    value.years <= 100 && value.months < 12 && value.days < 30
}

export function durationOf(from, to) {
  const { months, days } = elapsed(from, to)
  // Only the calendar anniversary completes a month in a continuous run.
  return months * 30 + Math.min(days, 29)
}

export function midpointDate(from, until) {
  const middle = Math.floor((timestamp(from) + timestamp(until)) / (2 * DAY_MS))
  return new Date(middle * DAY_MS).toISOString().slice(0, 10)
}

export function remainingTime(from, to) {
  const { months, days } = elapsed(from, to > from ? to : from)
  return { years: Math.floor(months / 12), months: months % 12, days }
}
