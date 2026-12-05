import {
  DASHBOARD_DESIGN_BACKGROUND_DEFAULTS,
  DASHBOARD_DESIGN_BACKGROUND_IMAGE_HINT,
  DASHBOARD_DESIGN_BACKGROUND_IMAGE_PLACEHOLDER,
  DASHBOARD_DESIGN_BACKGROUND_IMAGE_PROBLEM,
  DASHBOARD_DESIGN_IMAGE_ADDRESS,
  DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS,
  DASHBOARD_DESIGN_LABEL_IMAGE,
} from '@/constants/dashboard-design-panels-inspector'
import { designCssUrl, designCssUrlValue, designStyleText } from '@/lib/dashboard-design-style'
import type { DashboardDesignStyleRowProps } from '@/types/interfaces/dashboard-design-panels'
import { Input } from '@repo/ui/components/input'
import { FIELD_ERROR_COMPACT_CLASS } from '@repo/ui/constants/ui'
import { useFieldDraft } from '@repo/ui/hooks/use-field-draft'
import { useId } from 'react'

export function DashboardDesignBackgroundImage({ style, onStyle }: DashboardDesignStyleRowProps) {
  const id = useId()
  const errorId = `${id}-error`
  const current = designCssUrlValue(designStyleText(style, 'backgroundImage'))
  const { text, pending, setDraft, markFocused, markBlurred } = useFieldDraft(current)
  const trimmed = text.trim()
  const problem =
    trimmed && !DASHBOARD_DESIGN_IMAGE_ADDRESS.test(trimmed)
      ? DASHBOARD_DESIGN_BACKGROUND_IMAGE_PROBLEM
      : null

  const type = (next: string) => {
    setDraft(next)
    const address = next.trim()
    if (!address) {
      onStyle({
        backgroundImage: undefined,
        backgroundSize: undefined,
        backgroundRepeat: undefined,
        backgroundPosition: undefined,
      })
      return
    }
    if (!DASHBOARD_DESIGN_IMAGE_ADDRESS.test(address)) return
    onStyle({
      backgroundImage: designCssUrl(address),
      backgroundSize:
        designStyleText(style, 'backgroundSize') ?? DASHBOARD_DESIGN_BACKGROUND_DEFAULTS.size,
      backgroundRepeat:
        designStyleText(style, 'backgroundRepeat') ?? DASHBOARD_DESIGN_BACKGROUND_DEFAULTS.repeat,
      backgroundPosition:
        designStyleText(style, 'backgroundPosition') ??
        DASHBOARD_DESIGN_BACKGROUND_DEFAULTS.position,
    })
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>
        {DASHBOARD_DESIGN_LABEL_IMAGE}
      </label>
      <Input
        id={id}
        data-native-undo={pending ? '' : undefined}
        value={text}
        placeholder={DASHBOARD_DESIGN_BACKGROUND_IMAGE_PLACEHOLDER}
        aria-invalid={problem !== null || undefined}
        aria-describedby={problem ? errorId : undefined}
        spellCheck={false}
        autoComplete="off"
        onChange={(event) => type(event.target.value)}
        onFocus={markFocused}
        onBlur={markBlurred}
        className={DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS}
      />
      {problem ? (
        <span id={errorId} className={FIELD_ERROR_COMPACT_CLASS}>
          {problem}
        </span>
      ) : (
        <span className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>
          {DASHBOARD_DESIGN_BACKGROUND_IMAGE_HINT}
        </span>
      )}
    </div>
  )
}
