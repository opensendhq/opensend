import {
  DASHBOARD_TEMPLATE_LOOKS,
  DESIGN_SYSTEM_THUMB_CARD_SAMPLES,
} from '@/constants/dashboard-template-lists'
import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_THUMB_PICKS } from '@/constants/design-system-thumb-cards'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { EmailThumb } from '@repo/ui/components/email-thumb'
import { ThumbCard } from '@repo/ui/components/thumb-card'
import { Badge } from '@repo/ui/components/badge'

export function DesignSystemThumbCards() {
  return (
    <>
      <DesignSystemExample
        title="Thumb card"
        uses={['thumb-card', 'email-thumb']}
        note="<ThumbCard title caption meta href onClick> <EmailThumb layout>"
        className="bg-background"
        bodyClassName="grid items-start gap-x-4 gap-y-6 p-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {DESIGN_SYSTEM_THUMB_CARD_SAMPLES().map((template) => (
          <ThumbCard
            key={template.id}
            title={template.name}
            caption={template.alias}
            href={`${DASHBOARD_SURFACE_ORIGIN}${dashboardPath(DASHBOARD_SCREENS.TEMPLATES)}`}
            meta={
              <Badge variant={DASHBOARD_TEMPLATE_LOOKS()[template.status].badge}>
                {DASHBOARD_TEMPLATE_LOOKS()[template.status].label}
              </Badge>
            }
          >
            <EmailThumb layout={template.layout} />
          </ThumbCard>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Thumb card to pick"
        uses={['thumb-card', 'email-thumb']}
        note="<ThumbCard selected detail> <EmailThumb html title> the real message, scaled to the card"
        className="bg-background"
        bodyClassName="grid items-start gap-x-4 gap-y-6 p-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {DESIGN_SYSTEM_THUMB_PICKS.map((pick) => (
          <ThumbCard key={pick.id} title={pick.name} detail={pick.detail} selected={pick.selected}>
            <EmailThumb html={pick.html} title={pick.name} />
          </ThumbCard>
        ))}
      </DesignSystemExample>
    </>
  )
}
