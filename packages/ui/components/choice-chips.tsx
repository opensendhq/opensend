import { CHOICE_CHIP_CLASS, CHOICE_CHIPS_CLASS } from '#ui/constants/ui'
import type { ChoiceChipsProps } from '#ui/types/interfaces/ui'
import { RadioGroup } from 'radix-ui'
import { cn } from '#ui/lib/utils'

export function ChoiceChips({
  options,
  value,
  onValueChange,
  name,
  disabled,
  className,
  ...labels
}: ChoiceChipsProps) {
  return (
    <RadioGroup.Root
      value={value}
      onValueChange={onValueChange}
      name={name}
      disabled={disabled}
      orientation="horizontal"
      className={cn(CHOICE_CHIPS_CLASS, className)}
      {...labels}
    >
      {options.map(({ value: choice, label, icon: Icon }) => (
        <RadioGroup.Item key={choice} value={choice} className={CHOICE_CHIP_CLASS}>
          {Icon ? <Icon aria-hidden /> : null}
          {label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
