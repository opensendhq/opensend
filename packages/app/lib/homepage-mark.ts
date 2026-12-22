import { HOMEPAGE_MARK_CLASS } from '@/constants/homepage-marks'
import type { HomepageMarkProps } from '@/types/interfaces/homepage'
import type { HomepageIcon } from '@/types/types/homepage'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { cn } from '@repo/ui/lib/utils'
import { createElement } from 'react'

export const homepageMark = (language: string): HomepageIcon =>
  function HomepageMark({ className }: HomepageMarkProps) {
    return createElement(LanguageMark, { language, className: cn(HOMEPAGE_MARK_CLASS, className) })
  }
