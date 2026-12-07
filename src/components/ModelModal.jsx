import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { photo } from '../lib/photo.js'

export default function ModelModal({ model, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={model.name} onClick={onClose}>
      <Link
        className="profile-card"
        to={`/models/${model.id}`}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Open ${model.name}'s full portfolio`}
      >
        <span className="profile-media">
          <img src={photo(model.cover, 720, 960)} alt={model.name} />
          {model.newFace && <span className="new-face-banner">New Face</span>}
        </span>
        <div className="profile-info">
          <p className="index">{model.city}{model.specialty ? ` — ${model.specialty}` : ''}</p>
          <h3>{model.name}</h3>
          {model.tagline && <p className="profile-tagline">“{model.tagline}”</p>}
          <dl className="profile-stats">
            {[
              ['Gender', model.gender],
              ['Height', model.height],
              [
                'Measurements',
                [model.bust, model.waist, model.hips].some(Boolean)
                  ? [model.bust, model.waist, model.hips].map((v) => v || '—').join(' · ')
                  : '',
              ],
              ['Shoes', model.shoes],
              ['Hair', model.hair],
              ['Eyes', model.eyes],
              ['Based in', model.city],
            ]
              .filter(([, v]) => v)
              .map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
          </dl>
          <span className="profile-cta">View full portfolio →</span>
        </div>
      </Link>
      <button className="lb-close" aria-label="Close" onClick={onClose}>×</button>
    </div>
  )
}
