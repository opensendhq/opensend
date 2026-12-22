import { HomepageLinkMark } from '@/components/homepage/homepage-link-mark'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { SiteIntro } from '@/components/site/site-intro'
import { HOMEPAGE_QUICKSTART_LINKS } from '@/constants/homepage-quickstart-links'
import { SITE_STACK_CLASS, SITE_STACKS_CLASS } from '@/constants/site-stacks'
import { Stack } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Reveal } from '@repo/ui/components/reveal'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteStacks() {
  return (
    <HomepageSection tone={FEATURE_TONES.NEUTRAL}>
      <SiteIntro
        icon={Stack}
        label={m['site.kit.stacksLabel']()}
        lead={m['site.kit.stacksLead']()}
        rest={m['site.kit.stacksRest']()}
      >
        <Reveal as="ul" className={`${SITE_STACKS_CLASS} mt-10`}>
          {HOMEPAGE_QUICKSTART_LINKS.map((link) => (
            <li key={link.id} className="grid min-w-0">
              <HomepageSiteLink link={link} className={SITE_STACK_CLASS}>
                <HomepageLinkMark link={link} className="size-5" />
                <span className="min-w-0 truncate">{link.name?.() ?? link.title()}</span>
              </HomepageSiteLink>
            </li>
          ))}
        </Reveal>
      </SiteIntro>
    </HomepageSection>
  )
}
