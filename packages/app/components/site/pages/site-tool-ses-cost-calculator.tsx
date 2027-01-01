import { SiteToolPage } from '@/components/site/site-tool-page'
import { SiteToolPane } from '@/components/site/site-tool-pane'
import { SiteToolPanes } from '@/components/site/site-tool-panes'
import { SesCostCalculatorBill } from '@/components/site/tools/ses-cost-calculator-bill'
import { SesCostCalculatorHere } from '@/components/site/tools/ses-cost-calculator-here'
import { SesCostCalculatorInputs } from '@/components/site/tools/ses-cost-calculator-inputs'
import { SesCostCalculatorReference } from '@/components/site/tools/ses-cost-calculator-reference'
import { SITE_TOOL_SES_COST_CALCULATOR_COPY } from '@/constants/site-tool-ses-cost-calculator'
import { useSiteToolSesCostCalculator } from '@/hooks/use-site-tool-ses-cost-calculator'
import { m } from '@repo/messages/paraglide/messages'

export function SiteToolSesCostCalculator() {
  const tool = useSiteToolSesCostCalculator()

  return (
    <SiteToolPage
      copy={SITE_TOOL_SES_COST_CALCULATOR_COPY}
      reference={<SesCostCalculatorReference />}
    >
      <SiteToolPanes>
        <SiteToolPane title={m['site.tools.sesCostCalculator.inputPane']()}>
          <SesCostCalculatorInputs tool={tool} />
        </SiteToolPane>
        <SiteToolPane title={m['site.tools.sesCostCalculator.billPane']()}>
          <SesCostCalculatorBill tool={tool} />
        </SiteToolPane>
      </SiteToolPanes>
      {tool.usage ? <SesCostCalculatorHere sent={tool.usage.sent} /> : null}
    </SiteToolPage>
  )
}
