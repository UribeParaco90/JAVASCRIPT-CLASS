import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { formatPrice, products, services, useShop } from '../hooks/useShop'

function ProductCard({ product }) {
  const { addToCart } = useShop()
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <Link to={`/productos/${product.id}`} className="block h-48 bg-mist">
        <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
      </Link>
      <div className="p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-brand">{product.category}</p>
        <Link to={`/productos/${product.id}`} className="mt-1 block font-display text-lg hover:text-brand">{product.name}</Link>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-600">{product.description}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div><p className="font-semibold">{formatPrice(product.price)}</p><p className="text-xs text-slate-500">{product.stock} disponibles</p></div>
          <button onClick={() => addToCart(product)} className="rounded-lg bg-brand px-3 py-2 text-sm text-white hover:bg-cyan-800">Agregar</button>
        </div>
      </div>
    </article>
  )
}

export function Productos() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todas')
  const [feature, setFeature] = useState('Todas')
  const categories = ['Todas', ...new Set(products.map(product => product.category))]
  const features = ['Todas', ...new Set(products.flatMap(product => product.features))]
  const filtered = useMemo(() => products.filter(product =>
    (category === 'Todas' || product.category === category)
    && (feature === 'Todas' || product.features.includes(feature))
    && `${product.name} ${product.description} ${product.category} ${product.features.join(' ')}`.toLowerCase().includes(search.toLowerCase())),
  [category, feature, search])

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8"><p className="font-medium text-brand">Catálogo</p><h1 className="font-display text-3xl md:text-4xl">Productos</h1>
        <p className="mt-2 text-slate-600">Encuentra tecnología para trabajar, estudiar y disfrutar.</p></div>
      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input aria-label="Buscar productos" value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar por nombre o característica..." className="rounded-lg border border-slate-300 px-4 py-2" />
        <select aria-label="Filtrar por categoría" value={category} onChange={event => setCategory(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-4 py-2">
          {categories.map(option => <option key={option}>{option}</option>)}
        </select>
        <select aria-label="Filtrar por característica" value={feature} onChange={event => setFeature(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-4 py-2">
          {features.map(option => <option key={option}>{option}</option>)}
        </select>
      </div>
      {filtered.length
        ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(product => <ProductCard key={product.id} product={product} />)}</div>
        : <p className="rounded-xl bg-mist p-6 text-slate-600">No encontramos productos con esos filtros.</p>}
    </section>
  )
}

export function DetalleProducto() {
  const { id } = useParams()
  const product = products.find(item => item.id === Number(id))
  const { addToCart } = useShop()
  const [quantity, setQuantity] = useState(1)
  if (!product) return <section className="mx-auto max-w-4xl px-4 py-16"><h1 className="text-2xl">Producto no encontrado</h1><Link className="text-brand" to="/productos">Volver al catálogo</Link></section>
  return (
    <section className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-2">
      <img src={product.image} alt={product.name} className="h-80 w-full rounded-2xl object-cover" />
      <div><Link to="/productos" className="text-sm text-brand">← Volver a productos</Link><p className="mt-5 text-sm text-brand">{product.category}</p>
        <h1 className="mt-1 font-display text-3xl">{product.name}</h1><p className="mt-4 text-slate-600">{product.description}</p>
        <p className="mt-5 text-2xl font-semibold">{formatPrice(product.price)}</p><p className="mt-1 text-sm text-slate-500">{product.stock} unidades disponibles</p>
        <h2 className="mt-6 font-semibold">Características</h2><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-600">{product.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
        <div className="mt-6 flex items-center gap-3"><label htmlFor="quantity">Cantidad</label><input id="quantity" type="number" min="1" max={product.stock} value={quantity} onChange={event => setQuantity(Math.max(1, Math.min(Number(event.target.value) || 1, product.stock)))} className="w-20 rounded-lg border px-3 py-2" />
          <button disabled={!product.stock} onClick={() => addToCart(product, quantity)} className="rounded-lg bg-brand px-5 py-2 text-white disabled:opacity-50">Agregar al carrito</button></div>
      </div>
    </section>
  )
}

export function Servicios() {
  const { user } = useAuth()
  const [notice, setNotice] = useState('')
  const [requesting, setRequesting] = useState(null)
  const [contact, setContact] = useState({ name: user ? `${user.nombre} ${user.apellido || ''}`.trim() : '', email: user?.email || '', phone: '' })
  const submitRequest = event => {
    event.preventDefault()
    const requests = JSON.parse(localStorage.getItem('incognitotech.serviceRequests') || '[]')
    requests.unshift({ id: crypto.randomUUID(), service: requesting.name, ...contact, createdAt: new Date().toISOString(), status: 'Pendiente' })
    localStorage.setItem('incognitotech.serviceRequests', JSON.stringify(requests))
    setNotice(`Recibimos tu solicitud para "${requesting.name}". Te contactaremos pronto.`)
    setRequesting(null)
  }
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <p className="font-medium text-brand">Acompañamiento experto</p><h1 className="font-display text-3xl md:text-4xl">Servicios</h1>
      <p className="mb-8 mt-2 text-slate-600">Soluciones para que tus equipos funcionen mejor.</p>
      {notice && <p role="status" className="mb-5 rounded-lg bg-emerald-50 p-3 text-emerald-800">{notice}</p>}
      <div className="grid gap-5 md:grid-cols-3">{services.map(service => <article key={service.id} className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-cyan-50 text-2xl">⚙</div><h2 className="font-display text-xl">{service.name}</h2>
        <p className="mt-2 text-sm text-slate-600">{service.description}</p><p className="mt-4 font-semibold">{service.price ? formatPrice(service.price) : 'Sin costo'}</p>
        <p className="mt-2 text-xs text-slate-500">{service.conditions}</p><button onClick={() => { setNotice(''); setRequesting(service) }} className="mt-5 rounded-lg bg-brand px-4 py-2 text-sm text-white">Solicitar servicio</button>
      </article>)}</div>
      {requesting && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4" role="presentation" onClick={event => { if (event.target === event.currentTarget) setRequesting(null) }}>
        <form onSubmit={submitRequest} className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6"><div className="flex items-center justify-between"><h2 className="font-display text-xl">Solicitar: {requesting.name}</h2><button type="button" aria-label="Cerrar" onClick={() => setRequesting(null)}>✕</button></div>
          <input required placeholder="Nombre completo" value={contact.name} onChange={event => setContact({ ...contact, name: event.target.value })} className="w-full rounded-lg border px-3 py-2" />
          <input required type="email" placeholder="Correo electrónico" value={contact.email} onChange={event => setContact({ ...contact, email: event.target.value })} className="w-full rounded-lg border px-3 py-2" />
          <input required type="tel" placeholder="Teléfono de contacto" value={contact.phone} onChange={event => setContact({ ...contact, phone: event.target.value })} className="w-full rounded-lg border px-3 py-2" />
          <button className="w-full rounded-lg bg-brand px-4 py-2 text-white">Enviar solicitud</button>
        </form></div>}
    </section>
  )
}

export function Carrito() {
  const { cart, updateQuantity, removeFromCart } = useShop()
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return <section className="mx-auto max-w-4xl px-4 py-10"><h1 className="font-display text-3xl">Carrito de compras</h1>
    {!cart.length ? <div className="mt-6 rounded-xl bg-mist p-6"><p>Tu carrito está vacío.</p><Link to="/productos" className="mt-2 inline-block text-brand">Explorar productos →</Link></div> : <>
      <div className="mt-6 divide-y rounded-xl border bg-white">{cart.map(item => <article key={item.id} className="flex flex-wrap items-center gap-4 p-4">
        <img src={item.image} alt="" className="h-20 w-20 rounded-lg object-cover" /><div className="min-w-40 flex-1"><Link to={`/productos/${item.id}`} className="font-medium hover:text-brand">{item.name}</Link><p className="text-sm text-slate-600">{formatPrice(item.price)} · {item.stock} disponibles</p></div>
        <div className="flex items-center gap-2"><button aria-label={`Disminuir ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity - 1)} className="h-8 w-8 rounded border">−</button><span>{item.quantity}</span><button aria-label={`Aumentar ${item.name}`} disabled={item.quantity >= item.stock} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="h-8 w-8 rounded border disabled:opacity-40">+</button></div>
        <p className="w-28 text-right font-semibold">{formatPrice(item.price * item.quantity)}</p><button onClick={() => removeFromCart(item.id)} className="text-sm text-red-700">Quitar</button>
      </article>)}</div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm text-slate-500">Subtotal · Envío calculado en el checkout</p><p className="text-xl font-semibold">{formatPrice(subtotal)}</p></div><Link to="/checkout" className="rounded-lg bg-brand px-5 py-3 text-white">Finalizar compra</Link></div>
    </>}
  </section>
}

export function Checkout() {
  const { user } = useAuth()
  const { cart, clearCart, saveOrder } = useShop()
  const navigate = useNavigate()
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal >= 150000 ? 0 : (cart.length ? 12000 : 0)
  const [form, setForm] = useState({ name: user ? `${user.nombre} ${user.apellido || ''}`.trim() : '', email: user?.email || '', phone: '', address: '', city: '', department: '' })
  const [error, setError] = useState('')
  const submitOrder = event => {
    event.preventDefault()
    if (!cart.length) return setError('Agrega productos antes de finalizar la compra.')
    if (cart.some(item => item.quantity > item.stock)) return setError('La cantidad solicitada supera la disponibilidad.')
    const order = { id: `IT-${Date.now().toString().slice(-8)}`, userId: user?.id || null, customer: form, items: cart, subtotal, shipping, total: subtotal + shipping, status: 'pendiente', paymentStatus: 'pendiente', createdAt: new Date().toISOString() }
    saveOrder(order); clearCart(); navigate('/mis-pedidos', { state: { created: order.id } })
  }
  if (!cart.length) return <section className="mx-auto max-w-3xl px-4 py-12"><h1 className="font-display text-3xl">Checkout</h1><p className="mt-3">Tu carrito está vacío.</p><Link to="/productos" className="text-brand">Ir al catálogo</Link></section>
  return <section className="mx-auto max-w-5xl px-4 py-10"><h1 className="font-display text-3xl">Finalizar compra</h1><p className="mt-2 text-slate-600">Confirma tus datos y revisa el pedido.</p>
    <form onSubmit={submitOrder} className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]"><div className="grid content-start gap-3 sm:grid-cols-2">
      {[
        ['name', 'Nombre completo', 'text'], ['email', 'Correo electrónico', 'email'], ['phone', 'Número de contacto', 'tel'],
        ['address', 'Dirección de entrega', 'text'], ['city', 'Ciudad', 'text'], ['department', 'Departamento', 'text'],
      ].map(([key, label, type]) => <label key={key} className={key === 'address' ? 'sm:col-span-2' : ''}><span className="mb-1 block text-sm font-medium">{label}</span><input required type={type} value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></label>)}
      <p className="sm:col-span-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Demostración: el pedido queda pendiente. No se realiza ningún cobro; configura una pasarela (por ejemplo, Wompi Sandbox) en el backend para aceptar pagos.</p>
    </div><aside className="h-fit rounded-xl border bg-white p-5"><h2 className="font-display text-xl">Resumen del pedido</h2><ul className="my-4 space-y-3">{cart.map(item => <li key={item.id} className="flex justify-between gap-3 text-sm"><span>{item.name} × {item.quantity}</span><span>{formatPrice(item.price * item.quantity)}</span></li>)}</ul>
      <div className="space-y-2 border-t pt-3 text-sm"><p className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></p><p className="flex justify-between"><span>Envío</span><span>{shipping ? formatPrice(shipping) : 'Gratis'}</span></p><p className="flex justify-between border-t pt-2 text-base font-semibold"><span>Total</span><span>{formatPrice(subtotal + shipping)}</span></p></div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}<button className="mt-5 w-full rounded-lg bg-brand px-4 py-3 font-medium text-white">Crear pedido de prueba</button>
    </aside></form>
  </section>
}

export function MisPedidos({ admin = false }) {
  const { user } = useAuth()
  const { orders, updateOrderStatus } = useShop()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('Todos')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const visible = orders.filter(order => (admin || String(order.userId) === String(user?.id) || order.customer.email === user?.email)
    && (status === 'Todos' || order.status === status)
    && (!fromDate || order.createdAt.slice(0, 10) >= fromDate)
    && (!toDate || order.createdAt.slice(0, 10) <= toDate)
    && `${order.id} ${order.customer.name} ${order.customer.email}`.toLowerCase().includes(query.toLowerCase()))
  const sales = orders.filter(order => order.paymentStatus === 'aprobada').reduce((sum, order) => sum + order.total, 0)
  const labelStatus = value => value.charAt(0).toUpperCase() + value.slice(1)
  return <section className="mx-auto max-w-6xl px-4 py-10"><h1 className="font-display text-3xl">{admin ? 'Gestión de pedidos' : 'Mis pedidos'}</h1>
    {admin && <p className="mt-2 text-sm text-slate-600">Ventas aprobadas en esta sesión del navegador: {formatPrice(sales)}</p>}
    {admin && <div className="my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar por pedido o cliente" className="rounded-lg border px-3 py-2" /><select value={status} onChange={event => setStatus(event.target.value)} className="rounded-lg border bg-white px-3 py-2"><option value="Todos">Todos los estados</option>{['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'].map(option => <option key={option} value={option}>{labelStatus(option)}</option>)}</select><label className="text-sm">Desde <input type="date" value={fromDate} onChange={event => setFromDate(event.target.value)} className="ml-1 rounded-lg border px-2 py-2" /></label><label className="text-sm">Hasta <input type="date" value={toDate} onChange={event => setToDate(event.target.value)} className="ml-1 rounded-lg border px-2 py-2" /></label></div>}
    {!visible.length ? <div className="mt-6 rounded-xl bg-mist p-6 text-slate-600">Aún no hay pedidos para mostrar.</div> :
      <div className="mt-5 space-y-4">{visible.map(order => <article key={order.id} className="rounded-xl border bg-white p-5">
        <div className="flex flex-wrap justify-between gap-2"><div><h2 className="font-semibold">Pedido {order.id}</h2><p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString('es-CO')} · {order.customer.name}</p></div><div className="text-right"><p className="font-semibold">{formatPrice(order.total)}</p><p className="text-sm">Pedido: {labelStatus(order.status)} · Pago: {labelStatus(order.paymentStatus)}</p></div></div>
        <ul className="mt-3 border-t pt-3 text-sm text-slate-600">{order.items.map(item => <li key={item.id}>{item.name} × {item.quantity} — {formatPrice(item.price * item.quantity)}</li>)}</ul>
        {admin && <label className="mt-4 block text-sm">Actualizar estado del pedido <select value={order.status} onChange={event => updateOrderStatus(order.id, event.target.value)} className="ml-2 rounded border bg-white px-2 py-1">{['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'].map(option => <option key={option} value={option}>{labelStatus(option)}</option>)}</select></label>}
      </article>)}</div>}
  </section>
}
