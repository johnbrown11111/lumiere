import { useState } from 'react'
import { useCrud } from '../../lib/api.js'

const BLANK = { name: '', featured: false, campaign_title: '', campaign_year: '' }

export default function ClientsAdmin() {
  const { rows, error, save, remove } = useCrud('/clients/all', '/clients')
  const [form, setForm] = useState(BLANK)
  const [editing, setEditing] = useState(null)
  const [status, setStatus] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setStatus('')
    try {
      await save(
        {
          ...form,
          campaign_title: form.featured ? form.campaign_title : null,
          campaign_year: form.featured ? form.campaign_year : null,
        },
        editing
      )
      setForm(BLANK)
      setEditing(null)
    } catch (err) {
      setStatus(err.message)
    }
  }

  if (error) return <p className="notice">Could not load clients: {error.message}</p>
  if (!rows) return null

  return (
    <>
      <form className="admin-form" onSubmit={submit}>
        <h3>{editing ? 'Edit client' : 'Add client'}</h3>
        <div className="admin-fields">
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label className="check-field">Featured campaign
            <span className="check">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
              Show on Clients page
            </span>
          </label>
          {form.featured && (
            <>
              <label>Campaign title<input value={form.campaign_title} onChange={(e) => setForm({ ...form, campaign_title: e.target.value })} required /></label>
              <label>Campaign year<input value={form.campaign_year} onChange={(e) => setForm({ ...form, campaign_year: e.target.value })} required /></label>
            </>
          )}
        </div>
        {status && <p className="admin-error">{status}</p>}
        <div className="admin-actions">
          <button className="submit sm">{editing ? 'Save changes' : 'Add client'}</button>
          {editing && (
            <button type="button" className="ghost" onClick={() => { setEditing(null); setForm(BLANK) }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <table className="admin-table">
        <thead>
          <tr><th>Name</th><th>Featured</th><th>Campaign</th><th /></tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="strong">{c.name}</td>
              <td>{c.featured ? 'Yes' : '—'}</td>
              <td>{c.featured ? `${c.campaign_title} — ${c.campaign_year}` : '—'}</td>
              <td className="row-actions">
                <button
                  onClick={() => {
                    setEditing(c.id)
                    setForm({
                      name: c.name,
                      featured: !!c.featured,
                      campaign_title: c.campaign_title ?? '',
                      campaign_year: c.campaign_year ?? '',
                    })
                  }}
                >
                  Edit
                </button>
                <button className="danger" onClick={() => confirm(`Delete ${c.name}?`) && remove(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
