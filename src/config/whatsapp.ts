// Keep {changeAmount} on its own line and {notes} directly below its heading.
// Empty optional fields are omitted from the message.
export const orderTemplate = `
🌸¡Hola, Orient Food!🌸

👤 *Cliente:* {customerName}

📋 *Pedido:*
{products}

💰 *{amountLabel}:* {subtotal}
🛵 *Modalidad:* {deliveryMethod}
💳 *Pago:* {paymentMethod}
💵 *Paga con:* {changeAmount}
📝 *Observaciones:*
{notes}
`
