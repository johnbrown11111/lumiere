import { useCallback, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApi } from '../lib/api.js'
import { photo } from '../lib/photo.js'
import Reveal from '../components/Reveal.jsx'
import Lightbox from '../components/Lightbox.jsx'

export default function ModelPortfolio() {
  const { id } = useParams()
  const { data: model, error } = useApi(`/models/${id}`)
  const [filter, setFilter] = useState('All')
  const [lightbox, setLightbox] = useState(null)

  const cats = useMemo(
    () => ['All', ...new Set((model?.photos ?? []).map((p) => p.cat))],
    [model]
  )
  const shots = useMemo(
    () =>
      (model?.photos ?? [])
        .filter((p) => filter === 'All' || p.cat === filter)
        .map((p) => ({ ...p, img: photo(p.img) })),
    [model, filter]
  )

  const moveLightbox = useCallback(
    (dir) => setLightbox((i) => (i + dir + shots.length) % shots.length),
    [shots.length]
  )

  if (error) {
    return (
      <section className="page-head">
        <p className="notice">This portfolio could not be found.</p>
        <Link className="back-link" to="/">← All models</Link>
      </section>
    )
  }
  if (!model) return <section className="page-head" />

  return (
    <>
      <section className="page-head">
        <Link className="back-link" to="/">← All talents</Link>
        <p className="index">{model.city}{model.specialty ? ` — ${model.specialty}` : ''}</p>
        <h1 className="page-title">{model.name}</h1>
        <p className="page-sub">
          {model.tagline && <>“{model.tagline}” · </>}
          Height {model.height}
          {model.hair && <> · {model.hair} hair</>}
          {model.eyes && <> · {model.eyes} eyes</>}
        </p>
      </section>

      <section className="section slim">
        <Reveal className="filters centered" role="tablist" aria-label="Portfolio categories">
          {cats.map((c) => (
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
        <div className="grid" key={filter}>
          {shots.map((s, i) => (
            <button
              key={s.id}
              className={`shot ${s.tall ? 'tall' : ''}`}
              style={{ animationDelay: `${i * 60}ms` }}
              onClick={() => setLightbox(i)}
            >
              <img src={s.img} alt={s.title} loading="lazy" />
              <span className="shot-meta">
                <em>{s.cat}</em>
                <strong>{s.title}</strong>
                <em>{s.year}</em>
              </span>
            </button>
          ))}
        </div>
      </section>

      {lightbox !== null && (
        <Lightbox items={shots} index={lightbox} onClose={() => setLightbox(null)} onMove={moveLightbox} />
      )}
    </>
  )
}
