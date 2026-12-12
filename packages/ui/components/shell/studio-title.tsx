import { Hint } from '#ui/components/hint'
import {
  STUDIO_TITLE_BLANK,
  STUDIO_TITLE_BUTTON_CLASS,
  STUDIO_TITLE_CLASS,
  STUDIO_TITLE_FIELD_CLASS,
  STUDIO_TITLE_HOLD_CLASS,
  STUDIO_TITLE_INPUT_CLASS,
  STUDIO_TITLE_MAX,
  STUDIO_TITLE_MIRROR_CLASS,
} from '#ui/constants/shell'
import type { StudioTitleProps } from '#ui/types/interfaces/shell'
import { useState } from 'react'

export function StudioTitle({
  value,
  label,
  maxLength = STUDIO_TITLE_MAX,
  onRename,
}: StudioTitleProps) {
  const [draft, setDraft] = useState<string | null>(null)

  if (!onRename) return <h1 className={STUDIO_TITLE_CLASS}>{value}</h1>

  const commit = () => {
    const next = draft?.trim()
    setDraft(null)
    if (next && next !== value) onRename(next)
  }

  if (draft === null) {
    return (
      <h1 className={STUDIO_TITLE_HOLD_CLASS}>
        <Hint label={label}>
          <button
            type="button"
            className={STUDIO_TITLE_BUTTON_CLASS}
            onClick={() => setDraft(value)}
          >
            {value}
          </button>
        </Hint>
      </h1>
    )
  }

  return (
    <form
      className="flex min-w-0"
      onSubmit={(event) => {
        event.preventDefault()
        commit()
      }}
    >
      <h1 className="sr-only">{value}</h1>
      <span className={STUDIO_TITLE_FIELD_CLASS}>
        <span aria-hidden className={STUDIO_TITLE_MIRROR_CLASS}>
          {draft || STUDIO_TITLE_BLANK}
        </span>
        <input
          placeholder={label}
          autoFocus
          aria-label={label}
          value={draft}
          maxLength={maxLength}
          size={1}
          className={STUDIO_TITLE_INPUT_CLASS}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => event.target.select()}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return
            event.preventDefault()
            event.stopPropagation()
            setDraft(null)
          }}
        />
      </span>
    </form>
  )
}
