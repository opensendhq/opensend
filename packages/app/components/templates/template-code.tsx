import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteGate } from '@/components/site/site-gate'
import { TemplateCodeCard } from '@/components/templates/template-code-card'
import { TemplateLooks } from '@/components/templates/template-looks'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { TEMPLATE_LINK_CLASS } from '@/constants/templates'
import {
  TEMPLATE_CODE_GATE_CLASS,
  TEMPLATE_CODE_ID,
  TEMPLATE_CODE_LICENSE_URL,
} from '@/constants/templates-code'
import type { TemplateCodeProps } from '@/types/interfaces/templates'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { Reveal } from '@repo/ui/components/reveal'
import { RichText } from '@repo/ui/components/rich-text'
import { cn } from '@repo/ui/lib/utils'

export function TemplateCode({ template, view }: TemplateCodeProps) {
  return (
    <HomepageSection anchor={TEMPLATE_CODE_ID}>
      <div className={cn(HOMEPAGE_INSET_CLASS, 'py-12 lg:py-16')}>
        <HomepageHeading lead={m['templates.code.lead']()} />
        <Reveal className="mt-8 grid min-w-0 gap-5">
          <TemplateLooks look={view.look} onLookChange={view.changeLook} />
          <SiteGate key={template.id} prerendered className={TEMPLATE_CODE_GATE_CLASS}>
            <TemplateCodeCard template={template} view={view} />
          </SiteGate>
        </Reveal>
        <div className="text-muted-foreground text-support mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          {template.variables.slice(0, 1).map(({ name }) => (
            <p key={name} className={cn(TEMPLATE_LINK_CLASS, 'min-w-0 break-words')}>
              <RichText
                text={m['templates.code.line']({ variable: `{{${name}}}` })}
                links={{ react: APP_PATHS.REACT_EMAIL }}
              />
            </p>
          ))}
          <MoreLink external to={TEMPLATE_CODE_LICENSE_URL}>
            {m['templates.code.licence']()}
          </MoreLink>
        </div>
      </div>
    </HomepageSection>
  )
}
