import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import {
  SITE_SIGNPOST_ACTION_CLASS,
  SITE_SIGNPOST_CARD_CLASS,
  SITE_SIGNPOSTS_CLASS,
} from '@/constants/site-signposts'
import type { SiteSignpostsProps } from '@/types/interfaces/site-signposts'
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react'
import { Reveal } from '@repo/ui/components/reveal'
import { StripCard } from '@repo/ui/components/strip-card'
import { cn } from '@repo/ui/lib/utils'

export function SiteSignposts({ posts, className }: SiteSignpostsProps) {
  return (
    <Reveal
      as="ul"
      data-cascade="deep"
      className={cn(HOMEPAGE_INSET_CLASS, SITE_SIGNPOSTS_CLASS, className)}
    >
      {posts.map((post) => {
        const Mark = post.icon
        const Arrow = post.href ? ArrowUpRight : ArrowRight

        return (
          <li key={post.id} className="grid min-w-0">
            <HomepageSiteLink link={post} className="group grid min-w-0 no-underline">
              <StripCard
                label={post.label()}
                mark={<Mark aria-hidden />}
                title={post.title()}
                className={SITE_SIGNPOST_CARD_CLASS}
              >
                <p>{post.lede()}</p>
                <span className={SITE_SIGNPOST_ACTION_CLASS}>
                  {post.action()}
                  <Arrow
                    aria-hidden
                    className="size-3.5 transition-hover motion-safe:group-hover:translate-x-0.5"
                  />
                </span>
              </StripCard>
            </HomepageSiteLink>
          </li>
        )
      })}
    </Reveal>
  )
}
