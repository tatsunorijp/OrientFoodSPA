import { deliveryEstimate, restaurant } from '../config/restaurant'
export const questions = [
  {
    question: '¿Cómo puedo realizar un pedido?',
    answer:
      'Elegí tus platos, completá tus datos y enviá tu pedido por WhatsApp. Te responderemos para confirmar la disponibilidad.',
  },
  {
    question: '¿Tienen servicio de delivery?',
    answer: `Sí. El costo estimado es de ${deliveryEstimate}, según la distancia. Compartinos tu ubicación por WhatsApp para confirmar el costo del envío.`,
  },
  {
    question: '¿Dónde retiro mi pedido?',
    answer: `En la recepción del ${restaurant.pickup}, en ${restaurant.city}.`,
  },
  {
    question: '¿Cuáles son los medios de pago?',
    answer: 'Aceptamos efectivo y transferencia bancaria.',
  },
  {
    question: '¿Puedo hacer un pedido con anticipación?',
    answer: 'Consultanos por WhatsApp para coordinar el horario y la disponibilidad.',
  },
  {
    question: '¿Qué hago si tengo una alergia alimentaria?',
    answer:
      'Informanos antes de confirmar el pedido para consultar los ingredientes y el riesgo de contaminación cruzada.',
  },
  {
    question: '¿Mi pedido se confirma automáticamente?',
    answer:
      'No. Nuestro equipo debe confirmar tu pedido por WhatsApp. El sitio no realiza cobros ni reservas automáticas.',
  },
]
