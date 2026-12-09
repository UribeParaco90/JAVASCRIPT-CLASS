import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import { useAuth } from './hooks/useAuth'
import Inicio from './pages/Inicio'
import { QuienesSomos, Contacto } from './pages/Estaticas'
import Login from './pages/Login'
import AdminLayout from './pages/admin/AdminLayout'
import Usuarios from './pages/admin/Usuarios'
import { Carrito, Checkout, DetalleProducto, MisPedidos, Productos, Servicios } from './pages/Tienda'
import ChatBot from './components/ChatBot'

const Publico = () => (<><Navbar /><main className="pt-16 min-h-screen"><Outlet /></main><Footer /><WhatsAppButton /><ChatBot /></>)
function Guard({ roles }) { const { user } = useAuth(); return user && roles.includes(user.rol) ? <Outlet /> : <Navigate to="/login" replace /> }
const Dashboard = () => { const { user } = useAuth(); return <h2 className="text-2xl font-display">Hola, {user.nombre}. Rol: {user.rol}</h2> }

export default function App() {
  return (
    <Routes>
      <Route element={<Publico />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/quienes-somos" element={<QuienesSomos />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/login" element={<Login />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/productos/:id" element={<DetalleProducto />} />
        <Route path="/servicios" element={<Servicios />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route element={<Guard roles={['Cliente', 'Administrador', 'Empleado']} />}>
          <Route path="/mis-pedidos" element={<MisPedidos />} />
        </Route>
      </Route>
      <Route element={<Guard roles={['Administrador', 'Empleado']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="pedidos" element={<MisPedidos admin />} />
          <Route element={<Guard roles={['Administrador']} />}><Route path="usuarios" element={<Usuarios />} /></Route>
        </Route>
      </Route>
    </Routes>
  )
}
