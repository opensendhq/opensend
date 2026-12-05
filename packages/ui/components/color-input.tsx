import {
  COLOR_INPUT_EMPTY_HEX,
  COLOR_SWATCH_CLASS,
  COMPACT_FIELD_CLASS,
  COMPACT_INPUT_CLASS,
  FIELD_ERROR_COMPACT_CLASS,
} from '#ui/constants/ui'
import { Popover, PopoverContent, PopoverTrigger } from '#ui/components/popover'
import { colourValueProblem } from '#ui/lib/template-validation'
import type { ColorInputProps } from '#ui/types/interfaces/ui'
import { colourToHex, isCssColour } from '#ui/lib/css-values'
import { ColorPicker } from '#ui/components/color-picker'
import { ColorSwatch } from '#ui/components/color-swatch'
import { useFieldDraft } from '#ui/hooks/use-field-draft'
import { Hint } from '#ui/components/hint'
import { X } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'
import { useId } from 'react'

export function ColorInput({
  value,
  onChange,
  swatches,
  swatchesLabel,
  placeholder,
  invalid,
  'aria-label': ariaLabel,
  className,
}: ColorInputProps) {
  const { draft, setDraft, text, pending, markFocused, markBlurred } = useFieldDraft(value ?? '')
  const problem = draft === null ? null : (colourValueProblem(draft) ?? invalid ?? null)
  const generated = useId()
  const errorId = `${generated}-error`

  const type = (next: string) => {
    setDraft(next)
    const trimmed = next.trim()
    if (!trimmed) onChange(undefined)
    else if (isCssColour(trimmed)) onChange(trimmed)
  }

  const choose = (next: string | undefined) => {
    setDraft(null)
    onChange(next)
  }

  return (
    <div className={cn('flex min-w-0 flex-1 flex-col gap-1', className)}>
      <div data-invalid={problem !== null} className={cn(COMPACT_FIELD_CLASS, 'gap-1 pl-1')}>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={m['app.blockInspector.pickColour']()}
              className={cn(COLOR_SWATCH_CLASS, 'size-6', !value && 'border-dashed')}
              style={value ? { backgroundColor: value } : undefined}
            />
          </PopoverTrigger>
          <PopoverContent data-undo-scope="" align="start" className="flex w-60 flex-col gap-3 p-3">
            <ColorPicker value={colourToHex(value) ?? COLOR_INPUT_EMPTY_HEX} onChange={choose} />
            {swatches && swatches.length > 0 && (
              <div className="flex flex-col gap-1.5">
                {swatchesLabel && (
                  <span className="text-muted-foreground text-[11px]">{swatchesLabel}</span>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {swatches.map((swatch) => (
                    <ColorSwatch
                      key={swatch}
                      color={swatch}
                      selected={swatch.toLowerCase() === value?.toLowerCase()}
                      onSelect={() => choose(swatch)}
                    />
                  ))}
                </div>
              </div>
            )}
          </PopoverContent>
        </Popover>
        <input
          data-native-undo={pending ? '' : undefined}
          value={text}
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-invalid={problem !== null || undefined}
          aria-describedby={problem ? errorId : undefined}
          spellCheck={false}
          autoComplete="off"
          className={cn(COMPACT_INPUT_CLASS, 'px-1 font-mono text-[11.5px]')}
          onChange={(event) => type(event.target.value)}
          onFocus={markFocused}
          onBlur={() => {
            markBlurred()
            if (!problem) setDraft(null)
          }}
        />
        {value !== undefined && (
          <Hint label={m['app.blockInspector.clearColour']()}>
            <button
              type="button"
              aria-label={m['app.blockInspector.clearColour']()}
              className="text-muted-foreground hover:text-foreground mr-1 flex size-5 shrink-0 items-center justify-center rounded hover:bg-[var(--glass-fill)]"
              onClick={() => choose(undefined)}
            >
              <X className="size-3" />
            </button>
          </Hint>
        )}
      </div>
      {problem && (
        <span id={errorId} className={FIELD_ERROR_COMPACT_CLASS}>
          {problem}
        </span>
      )}
    </div>
  )
}
