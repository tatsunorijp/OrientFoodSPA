import { restaurant } from '../../config/restaurant'
import { copy } from '../../data/copy'

const {
  hours: { firstDay, lastDay, start, end },
  timeZone,
} = restaurant
const clock = new Intl.DateTimeFormat('en-US', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export function isOpen(now: Date) {
  const parts = Object.fromEntries(clock.formatToParts(now).map(({ type, value }) => [type, value]))
  const weekday = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day)).getUTCDay() || 7
  const time = parts.hour + ':' + parts.minute
  return weekday >= firstDay && weekday <= lastDay && time >= start && time < end
}
const first = copy.days[firstDay - 1]
const last = copy.days[lastDay - 1]
const closedDays = [...copy.days.slice(lastDay), ...copy.days.slice(0, firstDay - 1)]
export const schedule = {
  shortDays: first.slice(0, 3) + ' – ' + last.slice(0, 3),
  range: start + ' – ' + end,
  full:
    first +
    ' ' +
    copy.through +
    ' ' +
    last.toLowerCase() +
    ' · ' +
    start +
    ' ' +
    copy.through +
    ' ' +
    end,
  closed: closedDays.length
    ? new Intl.ListFormat(restaurant.locale).format(
        closedDays.map((day, i) => (i ? day.toLowerCase() : day)),
      ) +
      ' · ' +
      copy.closed
    : '',
}
