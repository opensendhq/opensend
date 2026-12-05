import { FieldDraftReset } from '#ui/components/field-draft-reset'
import { useContext, useState } from 'react'

export const useFieldDraft = (current: string) => {
  const revision = useContext(FieldDraftReset)
  const [draft, setDraft] = useState<string | null>(null)
  const [seen, setSeen] = useState(current)
  const [seenRevision, setSeenRevision] = useState(revision)
  const [focused, setFocused] = useState(false)

  if (seenRevision !== revision) {
    setSeenRevision(revision)
    setSeen(current)
    if (draft !== null) setDraft(null)
  } else if (seen !== current) {
    setSeen(current)
    if (!focused && draft !== null) setDraft(null)
  }

  return {
    draft,
    setDraft,
    text: draft ?? current,
    pending: draft !== null && draft !== current,
    markFocused: () => setFocused(true),
    markBlurred: () => setFocused(false),
  }
}
