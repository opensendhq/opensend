import {
  COMPACT_FIELD_CLASS,
  COMPACT_INPUT_CLASS,
  FIELD_ERROR_COMPACT_CLASS,
  SCRUB_HANDLE_CLASS,
} from '#ui/constants/ui'
import { UnitInputUnitMenu } from '#ui/components/unit-input/unit-input-unit-menu'
import type { UnitInputProps } from '#ui/types/interfaces/ui'
import { useUnitInput } from '#ui/hooks/use-unit-input'
import { cn } from '#ui/lib/utils'

export function UnitInput({
  value,
  onChange,
  units,
  keywords,
  icon: Icon,
  min,
  placeholder,
  'aria-label': ariaLabel,
  className,
}: UnitInputProps) {
  const {
    keyword,
    unit,
    problem,
    errorId,
    text,
    pending,
    markFocused,
    options,
    scrub,
    type,
    choose,
    onBlur,
    onKeyDown,
  } = useUnitInput({ value, onChange, units, keywords, min })

  return (
    <div className={cn('flex min-w-0 flex-1 flex-col gap-1', className)}>
      <div data-invalid={problem !== null} className={COMPACT_FIELD_CLASS}>
        {Icon && (
          <span aria-hidden className={cn(SCRUB_HANDLE_CLASS, 'w-7')} {...scrub}>
            <Icon className="size-3.5" />
          </span>
        )}
        <input
          data-native-undo={pending ? '' : undefined}
          value={text}
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-invalid={problem !== null || undefined}
          aria-describedby={problem ? errorId : undefined}
          inputMode="decimal"
          spellCheck={false}
          autoComplete="off"
          className={cn(COMPACT_INPUT_CLASS, Icon ? 'pr-1' : 'px-2')}
          onChange={(event) => type(event.target.value)}
          onFocus={markFocused}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
        />
        <UnitInputUnitMenu options={options} keyword={keyword} unit={unit} choose={choose} />
      </div>
      {problem && (
        <span id={errorId} className={FIELD_ERROR_COMPACT_CLASS}>
          {problem}
        </span>
      )}
    </div>
  )
}
