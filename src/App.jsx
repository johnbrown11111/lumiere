import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Talents from './pages/Talents.jsx'
import ModelPortfolio from './pages/ModelPortfolio.jsx'
import Agencies from './pages/Agencies.jsx'
import Clients from './pages/Clients.jsx'
import Contact from './pages/Contact.jsx'
import Admin from './pages/admin/Admin.jsx'
import ModelsAdmin from './pages/admin/ModelsAdmin.jsx'
import AgenciesAdmin from './pages/admin/AgenciesAdmin.jsx'
import ClientsAdmin from './pages/admin/ClientsAdmin.jsx'
import ContactsAdmin from './pages/admin/ContactsAdmin.jsx'
import SettingsAdmin from './pages/admin/SettingsAdmin.jsx'
import './App.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/talents/:board" element={<Talents />} />
          <Route path="/models/:id" element={<ModelPortfolio />} />
          <Route path="/partners" element={<Agencies />} />
          <Route path="/agencies" element={<Navigate to="/partners" replace />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />}>
            <Route index element={<Navigate to="models" replace />} />
            <Route path="models" element={<ModelsAdmin />} />
            <Route path="agencies" element={<AgenciesAdmin />} />
            <Route path="clients" element={<ClientsAdmin />} />
            <Route path="contacts" element={<ContactsAdmin />} />
            <Route path="settings" element={<SettingsAdmin />} />
          </Route>
        </Routes>
      </main>
      <Footer />
    </>
  )
}
