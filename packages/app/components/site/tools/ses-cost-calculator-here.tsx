import {
  SES_COST_HERE_CELL_CLASS,
  SES_COST_HERE_PRICE_CLASS,
} from '@/constants/site-tool-ses-cost-calculator'
import { SITE_AMAZON_SES_PATH } from '@/constants/site-sending'
import { SITE_SERVER_AMAZON_SES_VERSION } from '@/constants/site-server-versions'
import { docsServerFrom } from '@/constants/docs-server-release'
import { sesCloudLine, sesCloudPrice } from '@/lib/ses-cost-here'
import type { SesCostCalculatorHereProps } from '@/types/interfaces/site-tool-ses-cost-calculator'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { MoreLink } from '@repo/ui/components/more-link'

export function SesCostCalculatorHere({ sent }: SesCostCalculatorHereProps) {
  return (
    <section
      aria-label={m['site.tools.sesCostCalculator.hereTitle']()}
      className="bg-border grid gap-px border-t lg:grid-cols-2"
    >
      <div className={SES_COST_HERE_CELL_CLASS}>
        <h3 className="text-foreground text-[15px] font-medium leading-6">
          {m['site.tools.sesCostCalculator.hereCloudTitle']()}
        </h3>
        <p className={SES_COST_HERE_PRICE_CLASS}>
          <AnimatedNumber value={sesCloudPrice(sent)} />
        </p>
        <p className="text-muted-foreground max-w-[60ch] text-sm leading-6">{sesCloudLine(sent)}</p>
        <MoreLink to={APP_PATHS.PRICING} className="mt-1">
          {m['site.tools.sesCostCalculator.hereCloudLink']()}
        </MoreLink>
      </div>
      <div className={SES_COST_HERE_CELL_CLASS}>
        <h3 className="text-foreground text-[15px] font-medium leading-6">
          {m['site.tools.sesCostCalculator.hereServerTitle']()}
        </h3>
        <p className={SES_COST_HERE_PRICE_CLASS}>
          {m['site.tools.sesCostCalculator.hereServerPrice']()}
        </p>
        <p className="text-muted-foreground max-w-[60ch] text-sm leading-6">
          {m['site.tools.sesCostCalculator.hereServerLine']({
            from: docsServerFrom(SITE_SERVER_AMAZON_SES_VERSION),
            product: PRODUCT_NAME,
          })}
        </p>
        <MoreLink to={SITE_AMAZON_SES_PATH} className="mt-1">
          {m['site.tools.sesCostCalculator.hereServerLink']()}
        </MoreLink>
      </div>
    </section>
  )
}
