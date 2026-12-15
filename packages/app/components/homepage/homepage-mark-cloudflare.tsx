import type { HomepageMarkProps } from '@/types/interfaces/homepage'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'

export function HomepageMarkCloudflare({ className }: HomepageMarkProps) {
  return <LanguageMark language="cloudflare" className={className} />
}
