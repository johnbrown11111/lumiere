import { useState, Fragment } from 'react'
import { useCrud } from '../../lib/api'

export default function ContactsAdmin() {
  const { rows, error, remove } = useCrud('/contacts')
  const [replies, setReplies] = useState({})
  const [loading, setLoading] = useState({})

  const generateReply = async (id) => {
    setLoading((l) => ({ ...l, [id]: true }))
    try {
      const res = await fetch(`/api/ai/reply/${id}`, { method: 'POST' })
      const data = await res.json()
      setReplies((r) => ({ ...r, [id]: data.reply || data.error }))
    } catch (e) {
      setReplies((r) => ({ ...r, [id]: 'Error: ' + e.message }))
    }
    setLoading((l) => ({ ...l, [id]: false }))
  }

  if (error) return <p className="notice">Could not load contacts: {error.message}</p>
  if (!rows) return null

  return (
    <table className="admin-table">
      <thead>
        <tr><th>Received</th><th>Name</th><th>Email</th><th>Subject</th><th>Message</th><th /></tr>
      </thead>
      <tbody>
        {rows.map((c) => (
          <Fragment key={c.id}>
            <tr>
              <td className="nowrap">{c.created_at}</td>
              <td className="strong">{c.name}</td>
              <td><a href={`mailto:${c.email}`}>{c.email}</a></td>
              <td>{c.subject}</td>
              <td className="message">{c.message}</td>
              <td className="row-actions">
                <button onClick={() => generateReply(c.id)} disabled={loading[c.id]}>
                  {loading[c.id] ? '...' : 'AI Reply'}
                </button>
                <button className="danger" onClick={() => confirm(`Delete enquiry from ${c.name}?`) && remove(c.id)}>Delete</button>
              </td>
            </tr>
            {replies[c.id] && (
              <tr>
                <td colSpan={6} style={{background:'#1a1a1a', padding:'20px 24px', borderLeft:'3px solid #c8b69a', color:'#f4f1ec'}}>
                  <div style={{fontSize:11, letterSpacing:'0.15em', textTransform:'uppercase', color:'#c8b69a', marginBottom:12}}>AI Draft Reply</div>
                  <div style={{whiteSpace:'pre-wrap', fontFamily:'Georgia, serif', lineHeight:1.7}}>{replies[c.id]}</div>
                  <button style={{marginTop:16}} onClick={() => navigator.clipboard.writeText(replies[c.id])}>Copy</button>
                </td>
              </tr>
            )}
          </Fragment>
        ))}
        {rows.length === 0 && (
          <tr><td colSpan={6} className="empty">No enquiries yet.</td></tr>
        )}
      </tbody>
    </table>
  )
}
