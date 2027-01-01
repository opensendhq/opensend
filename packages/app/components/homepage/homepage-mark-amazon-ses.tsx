import type { HomepageMarkProps } from '@/types/interfaces/homepage'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'

export function HomepageMarkAmazonSes({ className }: HomepageMarkProps) {
  return <LanguageMark language="amazon-ses" className={className} />
}
