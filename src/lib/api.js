import { useEffect, useState } from 'react'

export async function api(path, opts) {
  const res = await fetch(`/api${path}`, opts)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? `Request failed (${res.status})`)
  }
  return res.json()
}

/* List + create/update/delete against one resource. `listPath` may differ
   from the mutation base (e.g. /clients/all vs /clients). */
export function useCrud(listPath, basePath = listPath) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(null)

  const reload = () => api(listPath).then(setRows, setError)
  useEffect(() => {
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listPath])

  const save = async (body, id) => {
    await api(id ? `${basePath}/${id}` : basePath, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    await reload()
  }
  const remove = async (id) => {
    await api(`${basePath}/${id}`, { method: 'DELETE' })
    await reload()
  }
  return { rows, error, save, remove, reload }
}

export function useApi(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    let live = true
    setData(null)
    setError(null)
    api(path).then(
      (d) => live && setData(d),
      (e) => live && setError(e)
    )
    return () => {
      live = false
    }
  }, [path])
  return { data, error }
}
