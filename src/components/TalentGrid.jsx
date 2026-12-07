import { useMemo, useState } from 'react'
import { useApi } from '../lib/api.js'
import { photo } from '../lib/photo.js'
import Reveal from './Reveal.jsx'
import ModelModal from './ModelModal.jsx'

const SPECIALTIES = ['All', 'Editorial', 'Runway', 'Beauty', 'Campaign', 'Curve']

export default function TalentGrid({ models, error }) {
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const { data: settings } = useApi('/settings')
  const showFilters = settings?.show_specialty_filters === true

  const shown = useMemo(
    () => (models ?? []).filter((m) => filter === 'All' || m.specialty === filter),
    [models, filter]
  )

  return (
    <>
      {showFilters && (
        <Reveal className="filters" role="tablist" aria-label="Talent specialties">
          {SPECIALTIES.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={filter === c}
              className={filter === c ? 'active' : ''}
              onClick={() => setFilter(c)}
            >
              {c}
            </button>
          ))}
        </Reveal>
      )}

      {error && <p className="notice">The talent board could not be loaded — is the API running?</p>}
      {models && shown.length === 0 && <p className="notice">No talents in this category yet.</p>}
      {models && (
        <div className="models" key={filter}>
          {shown.map((m, i) => (
            <button
              key={m.id}
              className="model-card"
              style={{ animationDelay: `${i * 60}ms` }}
              onClick={() => setSelected(m)}
            >
              <span className="card-media">
                <img src={photo(m.cover)} alt={m.name} loading="lazy" />
                {m.newFace && <span className="new-face-banner">New Face</span>}
              </span>
              <span className="model-name">{m.name}</span>
              <span className="model-city">{m.city}{m.specialty ? ` — ${m.specialty}` : ''}</span>
            </button>
          ))}
        </div>
      )}

      {selected && <ModelModal model={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
