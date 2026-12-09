import { createContext, useContext, useEffect, useState } from 'react'

export const products = [
  { id: 1, name: 'Portátil Lenovo IdeaPad 3', category: 'Computadores', description: 'Portátil versátil para estudiar, trabajar y disfrutar de tus contenidos.', price: 2199000, stock: 8, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80', features: ['Intel Core i5', '8 GB RAM', 'SSD 512 GB', 'Pantalla 15.6 pulgadas'] },
  { id: 2, name: 'Samsung Galaxy A55', category: 'Celulares', description: 'Un celular de gran rendimiento con pantalla Super AMOLED y cámara avanzada.', price: 1799000, stock: 12, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80', features: ['256 GB de almacenamiento', '8 GB RAM', 'Cámara principal 50 MP', 'Batería 5000 mAh'] },
  { id: 3, name: 'Audífonos JBL Tune 520BT', category: 'Audio', description: 'Audio inalámbrico cómodo para acompañarte durante todo el día.', price: 189900, stock: 20, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', features: ['Bluetooth', 'Hasta 57 horas de batería', 'Diseño plegable', 'Carga USB-C'] },
  { id: 4, name: 'Mouse Logitech M280', category: 'Accesorios', description: 'Mouse inalámbrico ergonómico, preciso y fácil de transportar.', price: 79900, stock: 25, image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80', features: ['Conexión inalámbrica', 'Sensor óptico', 'Diseño ergonómico', 'Receptor USB'] },
  { id: 5, name: 'Monitor LG 24 pulgadas', category: 'Computadores', description: 'Monitor Full HD con colores nítidos para productividad y entretenimiento.', price: 699900, stock: 6, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80', features: ['Full HD 1920 x 1080', 'Panel IPS', '75 Hz', 'HDMI'] },
  { id: 6, name: 'Teclado mecánico Redragon', category: 'Accesorios', description: 'Teclado mecánico compacto con retroiluminación para jugar y trabajar.', price: 229900, stock: 10, image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80', features: ['Switches mecánicos', 'Retroiluminación', 'Conexión USB', 'Distribución en español'] },
]

export const services = [
  { id: 1, name: 'Mantenimiento preventivo', description: 'Limpieza interna, revisión de componentes y optimización de tu computador.', price: 120000, conditions: 'Servicio con cita previa. El diagnóstico inicial no tiene costo.' },
  { id: 2, name: 'Instalación y configuración', description: 'Instalación de programas, sistema operativo y configuración de periféricos.', price: 85000, conditions: 'El cliente debe contar con licencias de software cuando sean necesarias.' },
  { id: 3, name: 'Asesoría tecnológica', description: 'Te ayudamos a elegir el equipo y los accesorios adecuados para tus necesidades.', price: 0, conditions: 'Asesoría gratuita por videollamada o en nuestra sede, con cita previa.' },
]

export const formatPrice = amount => new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 0,
}).format(amount)

const readStorage = (key, fallback) => {
  const value = localStorage.getItem(key)
  return value ? JSON.parse(value) : fallback
}

const ShopContext = createContext(null)
export const useShop = () => useContext(ShopContext)

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage('incognitotech.cart', []))
  const [orders, setOrders] = useState(() => readStorage('incognitotech.orders', []))

  useEffect(() => localStorage.setItem('incognitotech.cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('incognitotech.orders', JSON.stringify(orders)), [orders])

  const addToCart = (product, quantity = 1) => setCart(current => {
    const existing = current.find(item => item.id === product.id)
    if (existing) return current.map(item => item.id === product.id
      ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) } : item)
    return [...current, { ...product, quantity: Math.min(quantity, product.stock) }]
  })
  const updateQuantity = (id, quantity) => setCart(current => current
    .map(item => item.id === id ? { ...item, quantity: Math.min(quantity, item.stock) } : item)
    .filter(item => item.quantity > 0))
  const removeFromCart = id => setCart(current => current.filter(item => item.id !== id))
  const clearCart = () => setCart([])
  const saveOrder = order => setOrders(current => [order, ...current])
  const updateOrderStatus = (id, status) => setOrders(current =>
    current.map(order => order.id === id ? { ...order, status } : order))

  return <ShopContext.Provider value={{
    cart, orders, addToCart, updateQuantity, removeFromCart, clearCart, saveOrder, updateOrderStatus,
  }}>{children}</ShopContext.Provider>
}
