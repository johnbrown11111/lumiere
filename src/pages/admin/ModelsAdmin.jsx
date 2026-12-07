import { useEffect, useState } from 'react'
import { api, useCrud } from '../../lib/api.js'

const BLANK = {
  name: '', city: '', specialty: '', height: '', tagline: '',
  gender: 'Female', hair: '', eyes: '', bust: '', waist: '', hips: '', shoes: '',
  new_face: false,
}
const SPECIALTIES = ['Editorial', 'Runway', 'Beauty', 'Campaign', 'Curve']
const PHOTO_CATS = ['Editorial', 'Runway', 'Beauty', 'Campaign']

export default function ModelsAdmin() {
  const { rows, error, save, remove } = useCrud('/models')
  const [form, setForm] = useState(BLANK)
  const [editing, setEditing] = useState(null)
  const [photosFor, setPhotosFor] = useState(null)
  const [status, setStatus] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setStatus('')
    try {
      await save(form, editing)
      setForm(BLANK)
      setEditing(null)
    } catch (err) {
      setStatus(err.message)
    }
  }

  const startEdit = (m) => {
    setEditing(m.id)
    setForm({
      name: m.name, city: m.city, specialty: m.specialty, height: m.height, tagline: m.tagline,
      gender: m.gender, hair: m.hair, eyes: m.eyes, bust: m.bust, waist: m.waist, hips: m.hips, shoes: m.shoes,
      new_face: !!m.newFace,
    })
  }

  const del = async (m) => {
    if (!confirm(`Delete ${m.name} and all their photos?`)) return
    await remove(m.id)
    if (photosFor === m.id) setPhotosFor(null)
  }

  if (error) return <p className="notice">Could not load models: {error.message}</p>
  if (!rows) return null

  return (
    <>
      <form className="admin-form" onSubmit={submit}>
        <h3>{editing ? 'Edit model' : 'Add model'}</h3>
        <div className="admin-fields">
          <label>Name<input value={form.name} onChange={set('name')} required /></label>
          <label>Gender
            <select value={form.gender} onChange={set('gender')}>
              <option>Female</option>
              <option>Male</option>
            </select>
          </label>
          <label>City<input value={form.city} onChange={set('city')} required /></label>
          <label>Specialty
            <select value={form.specialty} onChange={set('specialty')}>
              <option value="">None</option>
              {SPECIALTIES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Height<input value={form.height} onChange={set('height')} placeholder={`5'11"`} required /></label>
          <label>Shoe size<input value={form.shoes} onChange={set('shoes')} placeholder="39 EU" /></label>
          <label>Hair color<input value={form.hair} onChange={set('hair')} placeholder="Dark brown" /></label>
          <label>Eye color<input value={form.eyes} onChange={set('eyes')} placeholder="Hazel" /></label>
          <label>{form.gender === 'Male' ? 'Chest (cm)' : 'Bust (cm)'}<input value={form.bust} onChange={set('bust')} placeholder="84" /></label>
          <label>Waist (cm)<input value={form.waist} onChange={set('waist')} placeholder="61" /></label>
          <label>Hips (cm)<input value={form.hips} onChange={set('hips')} placeholder="89" /></label>
          <label>Tagline<input value={form.tagline} onChange={set('tagline')} /></label>
          <label className="span-2">New face
            <span className="check">
              <input
                type="checkbox"
                checked={form.new_face}
                onChange={(e) => setForm({ ...form, new_face: e.target.checked })}
              />
              Show on the New Faces board with a banner on the profile picture
            </span>
          </label>
        </div>
        {status && <p className="admin-error">{status}</p>}
        <div className="admin-actions">
          <button className="submit sm">{editing ? 'Save changes' : 'Add model'}</button>
          {editing && (
            <button type="button" className="ghost" onClick={() => { setEditing(null); setForm(BLANK) }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <table className="admin-table">
        <thead>
          <tr><th>Name</th><th>Gender</th><th>City</th><th>Specialty</th><th>New face</th><th>Height</th><th>Photos</th><th /></tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <RowGroup
              key={m.id}
              model={m}
              open={photosFor === m.id}
              onToggle={() => setPhotosFor(photosFor === m.id ? null : m.id)}
              onEdit={() => startEdit(m)}
              onDelete={() => del(m)}
            />
          ))}
        </tbody>
      </table>
    </>
  )
}

function RowGroup({ model, open, onToggle, onEdit, onDelete }) {
  return (
    <>
      <tr>
        <td className="strong">{model.name}</td>
        <td>{model.gender}</td>
        <td>{model.city}</td>
        <td>{model.specialty || '—'}</td>
        <td>{model.newFace ? 'Yes' : '—'}</td>
        <td>{model.height}</td>
        <td>{model.photoCount}</td>
        <td className="row-actions">
          <button onClick={onToggle}>{open ? 'Close' : 'Photos'}</button>
          <button onClick={onEdit}>Edit</button>
          <button className="danger" onClick={onDelete}>Delete</button>
        </td>
      </tr>
      {open && (
        <tr className="expand-row">
          <td colSpan={8}><PhotoManager modelId={model.id} /></td>
        </tr>
      )}
    </>
  )
}

const BLANK_PHOTO = { title: '', cat: 'Editorial', year: String(new Date().getFullYear()), tall: false }

function PhotoManager({ modelId }) {
  const [model, setModel] = useState(null)
  const [form, setForm] = useState(BLANK_PHOTO)
  const [status, setStatus] = useState('')

  const load = () => api(`/models/${modelId}`).then(setModel, (e) => setStatus(e.message))
  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelId])

  const add = async (e) => {
    e.preventDefault()
    setStatus('')
    try {
      await api(`/models/${modelId}/photos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setForm(BLANK_PHOTO)
      await load()
    } catch (err) {
      setStatus(err.message)
    }
  }

  const del = async (p) => {
    if (!confirm(`Delete “${p.title}”?`)) return
    await api(`/photos/${p.id}`, { method: 'DELETE' })
    await load()
  }

  if (!model) return <p className="admin-error">{status}</p>

  return (
    <div className="photo-admin">
      <form className="photo-add" onSubmit={add}>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <select value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })}>
          {PHOTO_CATS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input placeholder="Year" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} required size={5} />
        <label className="check">
          <input type="checkbox" checked={form.tall} onChange={(e) => setForm({ ...form, tall: e.target.checked })} />
          Tall
        </label>
        <button className="submit sm">Add photo</button>
      </form>
      {status && <p className="admin-error">{status}</p>}
      <ul className="photo-list">
        {model.photos.map((p) => (
          <li key={p.id}>
            <span className="strong">{p.title}</span>
            <span>{p.cat} · {p.year}{p.tall ? ' · tall' : ''}</span>
            <button className="danger" onClick={() => del(p)}>Delete</button>
          </li>
        ))}
        {model.photos.length === 0 && <li className="empty">No photos yet.</li>}
      </ul>
    </div>
  )
}
