import { AnimatedNumberText } from '#ui/components/animated-number/animated-number-text'
import type { AnimatedNumberProps } from '#ui/types/interfaces/animated-number'
import { getLocale } from '@repo/messages/paraglide/runtime'

export function AnimatedNumber({ value, spoken = false, className }: AnimatedNumberProps) {
  if (typeof value !== 'number' && typeof value !== 'string') return value
  const text = typeof value === 'number' ? value.toLocaleString(getLocale()) : value

  return <AnimatedNumberText text={text} spoken={spoken} className={className} />
}
