import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#ui/components/select'
import type { SearchSelectProps } from '#ui/types/interfaces/ui'

export function SearchSelect({
  id,
  value,
  options,
  onChange,
  placeholder,
  ariaLabel,
  custom,
  align,
  size,
  disabled,
  invalid,
  className,
  contentClassName,
}: SearchSelectProps) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled} custom={custom}>
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        size={size}
        className={className}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent align={align} className={contentClassName}>
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            description={option.description}
            hint={option.hint}
            keywords={option.keywords}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
