import { Link } from 'react-router-dom'
import { useApi } from '../lib/api.js'
import Reveal from '../components/Reveal.jsx'

export default function Agencies() {
  const { data: agencies, error } = useApi('/agencies')

  return (
    <>
      <section className="page-head">
        <p className="index">Representation</p>
        <h1 className="page-title">Partners</h1>
        <p className="page-sub">The partner agencies our talents work with, worldwide.</p>
      </section>

      <section className="section slim">
        {error && <p className="notice">Agencies could not be loaded — is the API running?</p>}
        {agencies && (
          <Reveal className="agency-list">
            {agencies.map((a, i) => (
              <Link className="agency" to="/contact" key={a.id}>
                <span className="agency-no">{String(i + 1).padStart(2, '0')}</span>
                <span className="agency-name">{a.name}</span>
                <span className="agency-city">{a.city}</span>
                <span className="agency-role">{a.role} · since {a.since}</span>
                <span className="agency-arrow">→</span>
              </Link>
            ))}
          </Reveal>
        )}
      </section>
    </>
  )
}
