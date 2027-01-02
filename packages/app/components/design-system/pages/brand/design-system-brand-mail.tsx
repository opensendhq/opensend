import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_BRAND_CAPTION_CLASS,
  DESIGN_SYSTEM_BRAND_MAIL_FRAME_CLASS,
  DESIGN_SYSTEM_BRAND_MAIL_SANDBOX,
  DESIGN_SYSTEM_BRAND_MAIL_SCHEMES,
} from '@/constants/design-system-brand'
import {
  DASHBOARD_SYSTEM_LETTER_SAMPLES,
  dashboardSystemMailPreviewFile,
} from '@repo/api/constants/dashboard-system-mail'
import { DESIGN_SYSTEM_APP_PATHS } from '@/constants/design-system-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemBrandMail() {
  return (
    <>
      {DASHBOARD_SYSTEM_LETTER_SAMPLES.map(({ letter, label }) => (
        <DesignSystemExample
          key={letter.id}
          title={`Mail: ${label ?? letter.eyebrow}`}
          uses={[]}
          note="The product's own mail, built from the email blocks by systemLetterDesign"
          bodyClassName="grid items-start gap-4 lg:grid-cols-2"
        >
          {DESIGN_SYSTEM_BRAND_MAIL_SCHEMES.map((scheme) => (
            <figure key={scheme.id} className="grid min-w-0 gap-2.5">
              <div className="overflow-hidden rounded-lg border">
                <iframe
                  title={`${letter.eyebrow}, ${scheme.label}`}
                  src={fillPath(DESIGN_SYSTEM_APP_PATHS.LETTER, {
                    file: dashboardSystemMailPreviewFile(letter.id),
                  })}
                  sandbox={DESIGN_SYSTEM_BRAND_MAIL_SANDBOX}
                  loading="lazy"
                  className={cn(DESIGN_SYSTEM_BRAND_MAIL_FRAME_CLASS, scheme.className)}
                />
              </div>
              <figcaption className={cn(STRIP_LABEL_CLASS, DESIGN_SYSTEM_BRAND_CAPTION_CLASS)}>
                {scheme.label}
              </figcaption>
            </figure>
          ))}
        </DesignSystemExample>
      ))}
    </>
  )
}
