import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'

const SETTINGS = [
  {
    key: 'show_specialty_filters',
    label: 'Specialty filter menu',
    description: 'Show the All / Editorial / Runway / Beauty / Campaign / Curve menu above the talent boards.',
  },
]

export default function SettingsAdmin() {
  const [settings, setSettings] = useState(null)
  const [status, setStatus] = useState('')

  useEffect(() => {
    api('/settings').then(setSettings, (e) => setStatus(e.message))
  }, [])

  const toggle = async (key) => {
    const next = !settings[key]
    setSettings({ ...settings, [key]: next })
    setStatus('')
    try {
      await api('/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: next }),
      })
    } catch (err) {
      setSettings({ ...settings, [key]: !next })
      setStatus(err.message)
    }
  }

  if (!settings) return status ? <p className="notice">{status}</p> : null

  return (
    <div className="settings-list">
      {SETTINGS.map((s) => (
        <div className="setting-row" key={s.key}>
          <div>
            <p className="setting-label">{s.label}</p>
            <p className="setting-desc">{s.description}</p>
          </div>
          <button
            className={`switch ${settings[s.key] ? 'on' : ''}`}
            role="switch"
            aria-checked={settings[s.key]}
            aria-label={s.label}
            onClick={() => toggle(s.key)}
          >
            <i />
          </button>
        </div>
      ))}
      {status && <p className="admin-error">{status}</p>}
    </div>
  )
}
