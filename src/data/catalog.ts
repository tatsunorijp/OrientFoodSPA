export const categories = [
  'Combos',
  'Sushi y uramaki',
  'Temaki y niguiri',
  'Platos calientes',
  'Entradas',
]

export interface Product {
  id: string
  category: number
  name: string
  price: number
  description: string
  tile: number
}

export const products: Product[] = [
  {
    id: 'mixed',
    category: 0,
    name: 'Combo Mixto',
    price: 100000,
    description: '4 uramaki salmón, 4 rúcula con tomate seco, 3 niguiri y 8 hot philadelphia.',
    tile: 0,
  },
  {
    id: 'hot',
    category: 0,
    name: 'Combo Caliente',
    price: 125000,
    description: '5 gyoza, 9 Top Hot Philadelphia y 9 Hot Philadelphia.',
    tile: 1,
  },
  {
    id: 'salmon-lovers',
    category: 0,
    name: 'Combo Salmon Lovers',
    price: 110000,
    description: '8 uramaki salmón, 1 temaki y 3 niguiri.',
    tile: 2,
  },
  {
    id: 'vegetable-sushi',
    category: 1,
    name: 'Sushi de verduras',
    price: 35000,
    description: 'Sushi con verduras.',
    tile: 3,
  },
  {
    id: 'salmon-sushi',
    category: 1,
    name: 'Sushi de salmón',
    price: 45000,
    description: 'Sushi con salmón.',
    tile: 4,
  },
  {
    id: 'california',
    category: 1,
    name: 'Uramaki California',
    price: 45000,
    description: '8 unidades.',
    tile: 5,
  },
  {
    id: 'arugula',
    category: 1,
    name: 'Uramaki rúcula con tomate seco',
    price: 40000,
    description: 'Una combinación de sabores.',
    tile: 6,
  },
  {
    id: 'sunset',
    category: 1,
    name: 'Sunset Roll',
    price: 50000,
    description: 'Salmón, queso crema y aguacate.',
    tile: 7,
  },
  {
    id: 'temaki',
    category: 2,
    name: 'Temaki',
    price: 40000,
    description: '1 unidad.',
    tile: 8,
  },
  {
    id: 'nigiri',
    category: 2,
    name: 'Niguiri',
    price: 14000,
    description: '2 unidades. Arroz de sushi cubierto con salmón y wasabi.',
    tile: 9,
  },
  {
    id: 'katsu',
    category: 2,
    name: 'Katsu-Temaki',
    price: 50000,
    description: 'Temaki estilo katsu.',
    tile: 10,
  },
  {
    id: 'yakisoba',
    category: 3,
    name: 'Yakisoba',
    price: 45000,
    description: 'Fideos salteados con verduras. Unidades limitadas.',
    tile: 11,
  },
  {
    id: 'karaage',
    category: 3,
    name: 'Karaage',
    price: 35000,
    description: 'Pollo frito al estilo japonés.',
    tile: 12,
  },
  {
    id: 'top-hot',
    category: 3,
    name: 'Top Hot Philadelphia',
    price: 50000,
    description: '9 unidades.',
    tile: 13,
  },
  {
    id: 'gyoza',
    category: 4,
    name: 'Gyoza',
    price: 30000,
    description: '5 unidades.',
    tile: 14,
  },
  {
    id: 'spring-rolls-2',
    category: 4,
    name: 'Harumaki · 2 unidades',
    price: 15000,
    description: 'Rollitos primavera de verduras.',
    tile: 15,
  },
  {
    id: 'spring-rolls-4',
    category: 4,
    name: 'Harumaki · 4 unidades',
    price: 28000,
    description: 'Rollitos primavera de verduras.',
    tile: 15,
  },
  {
    id: 'spring-rolls-6',
    category: 4,
    name: 'Harumaki · 6 unidades',
    price: 40000,
    description: 'Rollitos primavera de verduras.',
    tile: 15,
  },
]
