import { stableJson } from '#ui/lib/stable-json'
import { useState } from 'react'

export function useRevision(data: unknown, token: number) {
  const [prev, setPrev] = useState({ data, token, revision: 0 })
  if (prev.data === data && prev.token === token) return prev.revision
  const changed = prev.token !== token || stableJson(prev.data) !== stableJson(data)
  const next = { data, token, revision: changed ? prev.revision + 1 : prev.revision }
  setPrev(next)
  return next.revision
}
