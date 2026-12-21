import comboFrio from '../assets/images/combo-frio.webp'
import comboMixto from '../assets/images/combo-mixto.webp'
import comboHot from '../assets/images/combo-hot.webp'
import comboSalmon from '../assets/images/combo-salmon.webp'
import sushiVerduras from '../assets/images/sushi-verduras.webp'
import uramakiSalmon from '../assets/images/uramaki-salmon.webp'
import uramakiVerduras from '../assets/images/uramaki-verduras.webp'
import uramakiRucula from '../assets/images/uramaki-rucula.webp'
import nigiri from '../assets/images/nigiri.webp'
import temaki from '../assets/images/temaki.webp'
import hot from '../assets/images/hot.webp'
import topHot from '../assets/images/top-hot.webp'
import miniKatsu from '../assets/images/mini-katsu.webp'
import gyoza from '../assets/images/gyoza.webp'
import karaage from '../assets/images/karaage.webp'
import yakisoba from '../assets/images/yakisoba.webp'
import harumaki from '../assets/images/harumaki.webp'
import roja from '../assets/images/roja.webp'
import tare from '../assets/images/tare.webp'

export const categories = ['Combos', 'Sushis', 'Calientes', 'Salsas'] as const
export type Category = (typeof categories)[number]

export interface Product {
  id: string
  category: Category
  name: string
  price: number
  description?: string
  portion?: string
  image: string
}

const harumakiDescription = 'Rollito primavera de verduras. Cada porción incluye 1 salsa agridulce.'

export const products: Product[] = [
  {
    id: 'combo-frio',
    category: 'Combos',
    name: 'Combo frío',
    price: 100000,
    description:
      '4 uramakis de salmón, 4 uramakis de rúcula con tomate seco, 3 nigiris y 1 temaki.',
    image: comboFrio,
  },
  {
    id: 'mixed',
    category: 'Combos',
    name: 'Combo mixto',
    price: 110000,
    portion: '19 piezas · calientes y frías',
    description:
      '4 uramakis de salmón, 4 uramakis de rúcula con tomate seco, 3 nigiris y 8 Hot Philadelphia.',
    image: comboMixto,
  },
  {
    id: 'combo-hot',
    category: 'Combos',
    name: 'Combo Hot',
    price: 100000,
    portion: '20 piezas de Top Hot',
    image: comboHot,
  },
  {
    id: 'salmon-lovers',
    category: 'Combos',
    name: 'Combo Salmon Lovers',
    price: 110000,
    description: '8 uramakis de salmón, 1 temaki y 3 nigiris.',
    image: comboSalmon,
  },
  {
    id: 'vegetable-sushi',
    category: 'Sushis',
    name: 'Sushi de verduras',
    price: 35000,
    portion: '8 unidades',
    description: 'Rolls con alga por fuera y relleno de verduras.',
    image: sushiVerduras,
  },
  {
    id: 'uramaki-salmon',
    category: 'Sushis',
    name: 'Uramaki de salmón',
    price: 45000,
    portion: '8 unidades',
    description: 'Salmón y queso crema, con arroz por fuera.',
    image: uramakiSalmon,
  },
  {
    id: 'uramaki-verduras',
    category: 'Sushis',
    name: 'Uramaki de verduras',
    price: 35000,
    portion: '8 unidades',
    description: 'Verduras, arroz por fuera y sésamo.',
    image: uramakiVerduras,
  },
  {
    id: 'arugula',
    category: 'Sushis',
    name: 'Uramaki de rúcula con tomate seco',
    price: 40000,
    portion: '8 unidades',
    description: 'Rúcula, tomate seco y queso crema.',
    image: uramakiRucula,
  },
  {
    id: 'nigiri',
    category: 'Sushis',
    name: 'Nigiri sushi',
    price: 15000,
    portion: '2 unidades',
    description: 'Arroz de sushi cubierto con salmón y wasabi.',
    image: nigiri,
  },
  {
    id: 'temaki',
    category: 'Sushis',
    name: 'Temaki',
    price: 40000,
    description: 'Cono de alga con salmón y queso crema.',
    image: temaki,
  },
  {
    id: 'hot-philadelphia',
    category: 'Calientes',
    name: 'Hot Philadelphia',
    price: 45000,
    portion: '9 a 10 unidades',
    description: 'Roll empanizado con salmón y queso crema.',
    image: hot,
  },
  {
    id: 'top-hot',
    category: 'Calientes',
    name: 'Top Hot Philadelphia',
    price: 50000,
    portion: '9 a 10 unidades',
    description: 'Hot Philadelphia con queso crema y cebollín encima.',
    image: topHot,
  },
  {
    id: 'mini-katsu',
    category: 'Calientes',
    name: 'Mini Katsu Temaki',
    price: 50000,
    portion: '4 unidades',
    description: 'Mini temakis empanizados y fritos.',
    image: miniKatsu,
  },
  {
    id: 'gyoza',
    category: 'Calientes',
    name: 'Gyoza',
    price: 30000,
    portion: '5 unidades',
    description: 'Empanaditas japonesas hechas a mano.',
    image: gyoza,
  },
  {
    id: 'karaage',
    category: 'Calientes',
    name: 'Karaage',
    price: 35000,
    description: 'Pollo frito.',
    image: karaage,
  },
  {
    id: 'yakisoba',
    category: 'Calientes',
    name: 'Yakisoba',
    price: 45000,
    portion: 'Unidades limitadas diariamente',
    description: 'Fideos salteados con carne y verduras.',
    image: yakisoba,
  },
  {
    id: 'spring-rolls-2',
    category: 'Calientes',
    name: 'Harumaki · 2 unidades',
    price: 15000,
    description: harumakiDescription,
    image: harumaki,
  },
  {
    id: 'spring-rolls-4',
    category: 'Calientes',
    name: 'Harumaki · 4 unidades',
    price: 28000,
    description: harumakiDescription,
    image: harumaki,
  },
  {
    id: 'spring-rolls-6',
    category: 'Calientes',
    name: 'Harumaki · 6 unidades',
    price: 40000,
    description: harumakiDescription,
    image: harumaki,
  },
  {
    id: 'roja',
    category: 'Salsas',
    name: 'Agridulce roja',
    price: 8000,
    portion: 'Por porción',
    description: 'Salsa adicional.',
    image: roja,
  },
  {
    id: 'tare',
    category: 'Salsas',
    name: 'Agridulce Tare',
    price: 8000,
    portion: 'Por porción',
    description: 'Salsa adicional.',
    image: tare,
  },
]
