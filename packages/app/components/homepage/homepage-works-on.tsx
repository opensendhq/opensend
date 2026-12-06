import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageStackMark } from '@/components/homepage/homepage-stack-mark'
import {
  HOMEPAGE_STACK_COPIES,
  HOMEPAGE_STACK_ITEM_CLASS,
  HOMEPAGE_STACK_LABEL_CLASS,
  HOMEPAGE_STACK_LIST_CLASS,
  HOMEPAGE_STACK_PARTS,
  HOMEPAGE_STACK_TILE_CLASS,
  HOMEPAGE_STACK_TRACK_CLASS,
} from '@/constants/homepage-stack'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Link } from 'react-router'

export function HomepageWorksOn() {
  return (
    <HomepageSection className="bg-border grid gap-px lg:grid-cols-[auto_minmax(0,1fr)]">
      <Link to={APP_PATHS.SELF_HOST} className={HOMEPAGE_STACK_LABEL_CLASS}>
        <span className="text-foreground font-medium">{m['homepage.hero.stackLead']()}</span>
        <span className="text-muted-foreground">{m['homepage.hero.stackRest']()}</span>
      </Link>
      <div className="bg-background group/stack flex min-w-0 items-center overflow-hidden py-6">
        <div className={HOMEPAGE_STACK_TRACK_CLASS}>
          {HOMEPAGE_STACK_COPIES.map((copy) => (
            <ul
              key={copy}
              aria-label={copy === 0 ? m['homepage.hero.stackLabel']() : undefined}
              aria-hidden={copy === 0 ? undefined : true}
              className={HOMEPAGE_STACK_LIST_CLASS}
            >
              {HOMEPAGE_STACK_PARTS.map((part) => (
                <li key={part.id} className={HOMEPAGE_STACK_ITEM_CLASS}>
                  <span className={HOMEPAGE_STACK_TILE_CLASS}>
                    <HomepageStackMark part={part} className="size-[18px]" />
                  </span>
                  {part.name()}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </HomepageSection>
  )
}
