import { SiteBand } from '@/components/site/site-band'
import { ArrowRight } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Link } from 'react-router'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'

export function TemplateReactBand() {
  return (
    <SiteBand
      icon={BRAND_ICONS.REACT_EMAIL}
      label={m['templates.reactLabel']()}
      lead={m['templates.reactLead']()}
      rest={m['templates.reactRest']()}
    >
      <div>
        <Button asChild size="lg">
          <Link to={APP_PATHS.REACT_EMAIL} className="group no-underline">
            {m['templates.reactLink']()}
            <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </SiteBand>
  )
}
