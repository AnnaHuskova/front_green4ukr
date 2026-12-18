export function formatEventDates(
  startDate: string | null,
  endDate: string | null,
  language: string,
): string {
  if (!startDate) return ''

  const locale = language.startsWith('uk')
    ? 'uk-UA'
    : 'en-GB'

  const formatter = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  const start = new Date(`${startDate}T00:00:00Z`)

  if (!endDate || startDate === endDate) {
    return formatter.format(start)
  }

  const end = new Date(`${endDate}T00:00:00Z`)

  return formatter.formatRange(start, end)
}