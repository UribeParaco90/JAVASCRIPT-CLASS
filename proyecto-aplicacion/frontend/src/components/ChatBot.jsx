import { useState } from 'react'
import { products, services, formatPrice } from '../hooks/useShop'

function answerQuestion(question) {
  const text = question.toLowerCase()
  if (/horario|abren|atienden/.test(text)) return 'Nuestro horario de atención es de lunes a sábado, de 9:00 a. m. a 6:00 p. m.'
  if (/contacto|teléfono|telefono|correo|ubicación|ubicacion|dirección|direccion/.test(text)) return 'Puedes escribirnos a contacto@incognitotech.com o llamarnos al +57 300 000 0000. Estamos en Bogotá, Colombia.'
  if (/pago|pagar|tarjeta|wompi/.test(text)) return 'El checkout está en modo demostración y no cobra dinero. La integración con Wompi Sandbox debe configurarse desde el backend.'
  if (/compra|comprar|pedido|carrito/.test(text)) return 'Agrega productos desde el catálogo al carrito, revisa cantidades y continúa al checkout para crear tu pedido.'
  const product = products.find(item => text.includes(item.name.toLowerCase()) || text.includes(item.category.toLowerCase()))
  if (product) return `${product.name}: ${product.description} Precio: ${formatPrice(product.price)}. Disponibles: ${product.stock}.`
  const service = services.find(item => text.includes(item.name.toLowerCase()) || text.includes('servicio'))
  if (service) return `${service.name}: ${service.description} Precio: ${service.price ? formatPrice(service.price) : 'sin costo'}.`
  if (/empresa|quiénes|quienes|incognitotech/.test(text)) return 'IncognitoTech es una tienda de tecnología con productos, soporte y asesoría para tus equipos.'
  return 'No estoy seguro de entenderte. Prueba preguntar por productos, precios, servicios, horarios, contacto o cómo comprar.'
}

export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [messages, setMessages] = useState([{ from: 'bot', text: '¡Hola! Soy el asistente de IncognitoTech. ¿Qué necesitas saber?' }])
  const send = text => {
    const question = text.trim()
    if (!question || typing) return
    setInput('')
    setMessages(current => [...current, { from: 'user', text: question }])
    setTyping(true)
    window.setTimeout(() => {
      setMessages(current => [...current, { from: 'bot', text: answerQuestion(question) }])
      setTyping(false)
    }, 500)
  }
  return (
    <div className="fixed bottom-24 right-5 z-40">
      {open && <section aria-label="Asistente virtual" className="mb-3 flex h-[min(30rem,75vh)] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl">
        <header className="flex items-center justify-between bg-ink px-4 py-3 text-white"><div><p className="font-semibold">Asistente IncognitoTech</p><p className="text-xs text-slate-300">Preguntas frecuentes</p></div>
          <button aria-label="Reiniciar conversación" onClick={() => setMessages([{ from: 'bot', text: '¡Hola! Soy el asistente de IncognitoTech. ¿Qué necesitas saber?' }])}>↻</button>
        </header>
        <div className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">{messages.map((message, index) => <p key={`${index}-${message.from}`} className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${message.from === 'user' ? 'ml-auto bg-brand text-white' : 'bg-mist text-ink'}`}>{message.text}</p>)}
          {typing && <p className="text-sm text-slate-500">El asistente está escribiendo…</p>}</div>
        <form onSubmit={event => { event.preventDefault(); send(input) }} className="flex gap-2 border-t p-3"><input aria-label="Escribe tu pregunta" value={input} onChange={event => setInput(event.target.value)} placeholder="Escribe tu pregunta..." className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm" />
          <button aria-label="Enviar mensaje" className="rounded-lg bg-brand px-3 text-white">➤</button></form>
      </section>}
      <button onClick={() => setOpen(value => !value)} aria-label={open ? 'Cerrar asistente' : 'Abrir asistente'} className="ml-auto grid h-14 w-14 place-items-center rounded-full bg-brand text-2xl text-white shadow-lg">{open ? '×' : '💬'}</button>
    </div>
  )
}
