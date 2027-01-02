import { getLocale } from '@repo/messages/paraglide/runtime'
import { DASHBOARD_STARTER_STYLE_LABELS, starterPreviewTitle } from '@/constants/dashboard-starters'
import { HOMEPAGE_FIGURE_TITLE_CLASS } from '@/constants/homepage'
import { HOMEPAGE_TEMPLATES_GRID_CLASS } from '@/constants/homepage-templates'
import { SITE_STARTERS } from '@/constants/site-starters.generated'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_STARTER_STYLE_ORDER } from '@repo/api/constants/dashboard-starter-kit'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { EmailThumb } from '@repo/ui/components/email-thumb'
import { ThumbCard } from '@repo/ui/components/thumb-card'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export function HomepageTemplateGallery() {
  return (
    <div className="grid min-w-0 gap-5">
      <h3 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
        <span className="text-foreground">
          {m['homepage.templates.galleryLead']({ count: SITE_STARTERS.total.toLocaleString(getLocale()) })}
        </span>{' '}
        {m['homepage.templates.galleryRest']({ looks: SITE_STARTERS.looks })}
      </h3>
      <ul className={HOMEPAGE_TEMPLATES_GRID_CLASS}>
        {SITE_STARTERS.items.map((item) => {
          const look = DASHBOARD_STARTER_STYLE_ORDER.find((style) => style === item.style)

          return (
            <li key={item.id} className="min-w-0">
              <ThumbCard
                title={item.name}
                detail={item.description}
                href={fillPath(APP_PATHS.TEMPLATE, { template: item.id })}
                meta={
                  look ? (
                    <Badge variant={TIMELINE_TONES.NEUTRAL}>
                      {DASHBOARD_STARTER_STYLE_LABELS[look]?.()}
                    </Badge>
                  ) : null
                }
              >
                <EmailThumb html={item.html} title={starterPreviewTitle(item.name)} />
              </ThumbCard>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
