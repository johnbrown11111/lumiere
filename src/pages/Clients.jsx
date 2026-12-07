import { useApi } from '../lib/api.js'
import { photo } from '../lib/photo.js'
import Reveal from '../components/Reveal.jsx'

export default function Clients() {
  const { data, error } = useApi('/clients')

  return (
    <>
      <section className="page-head">
        <p className="index">Clients</p>
        <h1 className="page-title">Campaigns &amp; Collaborations</h1>
        <p className="page-sub">A selection of houses and studios we have worked with.</p>
      </section>

      {error && <p className="notice">Clients could not be loaded — is the API running?</p>}
      {data && (
        <section className="section wide">
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
              {[...data.names, ...data.names].map((c, i) => (
                <span key={i}>{c.toUpperCase()}</span>
              ))}
            </div>
          </div>
          <div className="campaigns inset">
            {data.campaigns.map((c, i) => (
              <Reveal as="article" className="campaign" delay={i * 90} key={c.client}>
                <img src={photo(c.img, 1200, 900)} alt={`${c.client} — ${c.title}`} loading="lazy" />
                <p className="campaign-client">{c.client}</p>
                <p className="campaign-title">{c.title} — {c.year}</p>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
