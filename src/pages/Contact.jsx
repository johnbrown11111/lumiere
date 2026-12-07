import { useState } from 'react'
import { api } from '../lib/api.js'
import Reveal from '../components/Reveal.jsx'

export default function Contact() {
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.target))
    setStatus('sending')
    try {
      await api('/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setStatus('sent')
    } catch (err) {
      setErrorMsg(err.message)
      setStatus('error')
    }
  }

  return (
    <>
      <section className="page-head">
        <p className="index">Contact</p>
        <h1 className="page-title">Bookings &amp; Enquiries</h1>
        <p className="page-sub">For castings, campaigns and press — we reply within two working days.</p>
      </section>

      <section className="section slim contact">
        {status === 'sent' ? (
          <Reveal className="notice sent">
            <p>Thank you — your enquiry has been received.</p>
          </Reveal>
        ) : (
          <Reveal as="form" className="contact-form" onSubmit={onSubmit}>
            <div className="form-row">
              <label>
                Name
                <input name="name" required autoComplete="name" />
              </label>
              <label>
                Email
                <input name="email" type="email" required autoComplete="email" />
              </label>
            </div>
            <label>
              Subject
              <select name="subject" defaultValue="Booking enquiry">
                <option>Booking enquiry</option>
                <option>Casting</option>
                <option>Press</option>
                <option>General enquiry</option>
              </select>
            </label>
            <label>
              Message
              <textarea name="message" rows="6" required />
            </label>
            {status === 'error' && <p className="notice">Could not send: {errorMsg}</p>}
            <button className="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send enquiry'}
            </button>
          </Reveal>
        )}
      </section>
    </>
  )
}
