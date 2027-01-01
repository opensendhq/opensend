import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteGate } from '@/components/site/site-gate'
import { TemplateWords } from '@/components/templates/template-words'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_MARKDOWN_SKIP } from '@/constants/scripts'
import { TEMPLATE_KIND_CLASS, TEMPLATE_WORDS_CLASS } from '@/constants/templates'
import type { TemplateLookProps } from '@/types/interfaces/templates'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function TemplateBlocks({ template, look }: TemplateLookProps) {
  return (
    <HomepageSection>
      <div
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'grid items-start gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16',
        )}
      >
        <div className="min-w-0">
          <HomepageHeading lead={m['templates.blocksLead']()} rest={m['templates.blocksRest']()} />
          <Reveal as="ul" data-cascade className="mt-6 flex flex-wrap gap-2">
            {template.kinds.map((kind) => (
              <li key={kind} className={TEMPLATE_KIND_CLASS}>
                {kind}
              </li>
            ))}
          </Reveal>
          <MoreLink to={APP_PATHS.REACT_EMAIL} className="mt-6">
            {m['templates.blocksLink']()}
          </MoreLink>
        </div>
        <div className="min-w-0" {...SITE_MARKDOWN_SKIP}>
          <HomepageHeading lead={m['templates.textLead']()} rest={m['templates.textRest']()} />
          <SiteGate key={template.id} prerendered className={TEMPLATE_WORDS_CLASS}>
            <TemplateWords template={template} look={look} />
          </SiteGate>
        </div>
      </div>
    </HomepageSection>
  )
}
