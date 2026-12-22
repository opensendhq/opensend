import { AnimatedNumber } from '#ui/components/animated-number'
import type { PropertyValueProps } from '#ui/types/interfaces/shell'

export function PropertyValue({ item }: PropertyValueProps) {
  return item.counted ? <AnimatedNumber value={item.value} /> : item.value
}
