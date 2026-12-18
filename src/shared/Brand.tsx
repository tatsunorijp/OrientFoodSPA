import logo from '../assets/brand/logo.png'
import { copy } from '../data/copy'
import { restaurant } from '../config/restaurant'

export function Brand() {
  return (
    <a href="#home" aria-label={restaurant.name + ', ' + copy.home}>
      <img
        src={logo}
        width="178"
        height="58"
        style={{ width: 'clamp(8.25rem, 34vw, 11.125rem)', height: 'auto' }}
        alt={restaurant.name + ' ' + restaurant.city}
      />
    </a>
  )
}
