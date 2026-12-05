import { SiteState } from '@/components/site/site-state'
import { SITE_STATE_NOT_FOUND } from '@/constants/site-state'
import { ArrowRight, BookOpenText, MagnifyingGlass } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Link } from 'react-router'

export function SiteNotFound() {
  return (
    <SiteState
      code={SITE_STATE_NOT_FOUND}
      icon={MagnifyingGlass}
      label={m['site.state.notFoundLabel']()}
      lead={m['site.state.notFoundLead']()}
      rest={m['site.state.notFoundRest']()}
    >
      <Button asChild size="lg">
        <Link to={APP_PATHS.HOME} className="group no-underline">
          {m['site.state.home']()}
          <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link to={APP_PATHS.DOCS} className="no-underline">
          <BookOpenText />
          {m['site.state.docs']()}
        </Link>
      </Button>
    </SiteState>
  )
}
