export const restaurant = {
  name: 'Orient Food',
  city: 'Curuguaty',
  country: 'Paraguay',
  pickup: 'Hotel Orient Palace',
  whatsapp: '595972515496',
  instagram: 'orientfoodcty',
  locale: 'es-PY',
  currency: 'PYG',
  currencyLabel: 'G$',
  delivery: { minimum: 5000, maximum: 15000 },
  timeZone: 'America/Asuncion',
  // ISO weekdays, Monday = 1. One continuous same-day shift.
  hours: { firstDay: 3, lastDay: 6, start: '19:00', end: '22:00' },
} as const

export const whatsappUrl = 'https://wa.me/' + restaurant.whatsapp
export const instagramUrl = 'https://www.instagram.com/' + restaurant.instagram + '/'
export const mapUrl =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent([restaurant.pickup, restaurant.city, restaurant.country].join(' '))
export const phone = restaurant.whatsapp.replace(/^595(\d{3})(\d{3})(\d{3})$/, '0$1 $2 $3')
const amount = new Intl.NumberFormat(restaurant.locale, {
  style: 'currency',
  currency: restaurant.currency,
  maximumFractionDigits: 0,
})
export function money(value: number) {
  return (
    restaurant.currencyLabel +
    ' ' +
    amount
      .formatToParts(value)
      .filter(({ type }) => type === 'integer' || type === 'group')
      .map(({ value }) => value)
      .join('')
  )
}
export const deliveryEstimate =
  money(restaurant.delivery.minimum) + ' a ' + money(restaurant.delivery.maximum)
