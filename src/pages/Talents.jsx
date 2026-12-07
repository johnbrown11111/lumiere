import { Navigate, useParams } from 'react-router-dom'
import { useApi } from '../lib/api.js'
import TalentGrid from '../components/TalentGrid.jsx'

const BOARDS = {
  women: {
    title: 'Women',
    sub: 'The women’s board — editorial, runway, beauty and campaign.',
    match: (m) => m.gender === 'Female',
  },
  men: {
    title: 'Men',
    sub: 'The men’s board — editorial, runway and campaign.',
    match: (m) => m.gender === 'Male',
  },
  'new-faces': {
    title: 'New Faces',
    sub: 'The newest additions to Lumière.',
    match: (m) => m.newFace,
  },
}

export default function Talents() {
  const { board } = useParams()
  const def = BOARDS[board]
  const { data: models, error } = useApi('/models')

  if (!def) return <Navigate to="/" replace />

  return (
    <>
      <section className="page-head">
        <p className="index">Talents</p>
        <h1 className="page-title">{def.title}</h1>
        <p className="page-sub">{def.sub}</p>
      </section>
      <section className="section slim">
        <TalentGrid models={models ? models.filter(def.match) : null} error={error} />
      </section>
    </>
  )
}
