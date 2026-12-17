import { SitePageContext } from '@/lib/site-page-context'
import type { HomepageMarkProps } from '@/types/interfaces/homepage'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { use } from 'react'

export function SitePageMark({ className }: HomepageMarkProps) {
  const page = use(SitePageContext)

  if (!page?.link.mark) return null

  return <LanguageMark language={page.link.mark} mono className={className} />
}
