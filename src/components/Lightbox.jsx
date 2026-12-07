import { useEffect } from 'react'

export default function Lightbox({ items, index, onClose, onMove }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onMove(1)
      if (e.key === 'ArrowLeft') onMove(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onMove])

  const item = items[index]
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={item.img} alt={item.title} />
        <figcaption>
          <span className="lb-cat">{item.cat}</span>
          <span className="lb-title">{item.title}</span>
          <span className="lb-year">{item.year}</span>
        </figcaption>
      </figure>
      <button className="lb-close" aria-label="Close" onClick={onClose}>×</button>
      <button className="lb-arrow prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); onMove(-1) }}>←</button>
      <button className="lb-arrow next" aria-label="Next" onClick={(e) => { e.stopPropagation(); onMove(1) }}>→</button>
      <span className="lb-count">{index + 1} / {items.length}</span>
    </div>
  )
}
