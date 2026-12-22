import { Hint } from '#ui/components/hint'
import {
  SHELL_TITLE_TAGS,
  STUDIO_TITLE_BLANK,
  STUDIO_TITLE_BUTTON_CLASS,
  STUDIO_TITLE_CLASS,
  STUDIO_TITLE_FIELD_CLASS,
  STUDIO_TITLE_HOLD_CLASS,
  STUDIO_TITLE_INPUT_CLASS,
  STUDIO_TITLE_MAX,
  STUDIO_TITLE_MIRROR_CLASS,
} from '#ui/constants/shell'
import { FigureContext } from '#ui/lib/figure-context'
import type { StudioTitleProps } from '#ui/types/interfaces/shell'
import { use, useState } from 'react'

export function StudioTitle({
  value,
  label,
  maxLength = STUDIO_TITLE_MAX,
  onRename,
}: StudioTitleProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const Title = use(FigureContext) ? SHELL_TITLE_TAGS.FIGURE : SHELL_TITLE_TAGS.PAGE

  if (!onRename) return <Title className={STUDIO_TITLE_CLASS}>{value}</Title>

  const commit = () => {
    const next = draft?.trim()
    setDraft(null)
    if (next && next !== value) onRename(next)
  }

  if (draft === null) {
    return (
      <Title className={STUDIO_TITLE_HOLD_CLASS}>
        <Hint label={label}>
          <button
            type="button"
            className={STUDIO_TITLE_BUTTON_CLASS}
            onClick={() => setDraft(value)}
          >
            {value}
          </button>
        </Hint>
      </Title>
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
      <Title className="sr-only">{value}</Title>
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
