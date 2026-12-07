import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <span className="wordmark">Lumière</span>
      <nav aria-label="Footer">
        <Link to="/partners">Partners</Link>
        <Link to="/clients">Clients</Link>
        <Link to="/contact">Contact</Link>
        <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
        <Link to="/admin">Admin</Link>
      </nav>
      <span className="foot-copy">© 2026 Lumière — All rights reserved</span>
    </footer>
  )
}
