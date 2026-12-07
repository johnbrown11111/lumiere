import { useState } from 'react'
import { useCrud } from '../../lib/api.js'

const BLANK = { name: '', city: '', role: 'Representation', since: String(new Date().getFullYear()) }

export default function AgenciesAdmin() {
  const { rows, error, save, remove } = useCrud('/agencies')
  const [form, setForm] = useState(BLANK)
  const [editing, setEditing] = useState(null)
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

  if (error) return <p className="notice">Could not load agencies: {error.message}</p>
  if (!rows) return null

  return (
    <>
      <form className="admin-form" onSubmit={submit}>
        <h3>{editing ? 'Edit agency' : 'Add agency'}</h3>
        <div className="admin-fields">
          <label>Name<input value={form.name} onChange={set('name')} required /></label>
          <label>City<input value={form.city} onChange={set('city')} required /></label>
          <label>Role
            <select value={form.role} onChange={set('role')}>
              <option>Mother agency</option>
              <option>Representation</option>
            </select>
          </label>
          <label>Since<input value={form.since} onChange={set('since')} required /></label>
        </div>
        {status && <p className="admin-error">{status}</p>}
        <div className="admin-actions">
          <button className="submit sm">{editing ? 'Save changes' : 'Add agency'}</button>
          {editing && (
            <button type="button" className="ghost" onClick={() => { setEditing(null); setForm(BLANK) }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <table className="admin-table">
        <thead>
          <tr><th>Name</th><th>City</th><th>Role</th><th>Since</th><th /></tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td className="strong">{a.name}</td>
              <td>{a.city}</td>
              <td>{a.role}</td>
              <td>{a.since}</td>
              <td className="row-actions">
                <button onClick={() => { setEditing(a.id); setForm({ name: a.name, city: a.city, role: a.role, since: a.since }) }}>Edit</button>
                <button className="danger" onClick={() => confirm(`Delete ${a.name}?`) && remove(a.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
