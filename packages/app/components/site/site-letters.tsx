import { TemplateThumb } from '@/components/templates/template-thumb'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_LINKS_CLASS } from '@/constants/site'
import { SITE_LETTERS_CLASS, SITE_LETTERS_GRID_CLASS } from '@/constants/site-letters'
import { templatePathOf } from '@/lib/template-addresses'
import type { SiteLettersProps } from '@/types/interfaces/site-letters'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { Reveal } from '@repo/ui/components/reveal'
import { ThumbCard } from '@repo/ui/components/thumb-card'
import { cn } from '@repo/ui/lib/utils'

export function SiteLetters({ letters, children }: SiteLettersProps) {
  return (
    <div className={cn(HOMEPAGE_INSET_CLASS, SITE_LETTERS_CLASS)}>
      <Reveal as="ul" data-cascade className={SITE_LETTERS_GRID_CLASS}>
        {letters.map((letter) => (
          <li key={letter.id} className="min-w-0">
            <ThumbCard
              title={letter.title()}
              detail={letter.line()}
              href={templatePathOf(letter.id)}
            >
              <TemplateThumb id={letter.id} name={letter.title()} />
            </ThumbCard>
          </li>
        ))}
      </Reveal>
      <div className={SITE_LINKS_CLASS}>
        <MoreLink to={APP_PATHS.TEMPLATES}>{m['homepage.templates.galleryAll']()}</MoreLink>
        {children}
      </div>
    </div>
  )
}
