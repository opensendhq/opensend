import { SiteFeaturesCard } from '@/components/site/pages/site-features-card'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_FEATURES_GROUP_CLASS, SITE_FEATURES_GROUP_LINES } from '@/constants/site-features'
import type { SiteFeaturesGroupProps } from '@/types/interfaces/site-features'
import { m } from '@repo/messages/paraglide/messages'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteFeaturesGroup({ group }: SiteFeaturesGroupProps) {
  const line = SITE_FEATURES_GROUP_LINES[group.id]

  return (
    <div className={SITE_FEATURES_GROUP_CLASS}>
      <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-8 lg:py-10')}>
        {group.title ? (
          <h3 className="text-foreground text-[21px] font-medium leading-7 tracking-[-0.02em]">
            {group.title()}
          </h3>
        ) : null}
        {line ? (
          <p className="text-muted-foreground mt-2 max-w-[34ch] text-[15px] leading-6">{line()}</p>
        ) : null}
        <p className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground mt-5')}>
          {m['site.features.pagesCount']({ count: group.links.length })}
        </p>
      </div>
      <ul className="bg-border grid gap-px sm:grid-cols-2">
        {group.links.map((link) => (
          <li key={link.id} className="bg-background grid sm:last:odd:col-span-2">
            <SiteFeaturesCard link={link} />
          </li>
        ))}
      </ul>
    </div>
  )
}
