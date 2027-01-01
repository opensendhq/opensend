import { SesCostCalculatorCount } from '@/components/site/tools/ses-cost-calculator-count'
import { SesCostCalculatorSwitch } from '@/components/site/tools/ses-cost-calculator-switch'
import { SesCostCalculatorVolume } from '@/components/site/tools/ses-cost-calculator-volume'
import {
  SES_COST_GROUP_CLASS,
  SES_COST_GROUP_TITLE_CLASS,
  SES_COST_PAIR_CLASS,
  SES_COST_TRIO_CLASS,
  SES_ENDPOINTS_FACE,
  SES_EXTRA_FACES,
  SES_EXTRA_SWITCHES,
  SES_FREE_TIER_FACE,
  SES_MAIL_MANAGER_FACE,
  SES_RECEIVED_FACE,
  SES_RECEIVED_SIZE_FACE,
  SES_SENT_SIZE_FACE,
} from '@/constants/site-tool-ses-cost-calculator'
import type { SesCostCalculatorPartProps } from '@/types/interfaces/site-tool-ses-cost-calculator'
import { m } from '@repo/messages/paraglide/messages'

export function SesCostCalculatorInputs({ tool }: SesCostCalculatorPartProps) {
  return (
    <div className="grid gap-5">
      <section className={SES_COST_GROUP_CLASS}>
        <h3 className={SES_COST_GROUP_TITLE_CLASS}>
          {m['site.tools.sesCostCalculator.groupSend']()}
        </h3>
        <SesCostCalculatorVolume tool={tool} />
        <SesCostCalculatorCount tool={tool} face={SES_SENT_SIZE_FACE} />
      </section>
      <section className={SES_COST_GROUP_CLASS}>
        <h3 className={SES_COST_GROUP_TITLE_CLASS}>
          {m['site.tools.sesCostCalculator.groupReceive']()}
        </h3>
        <div className={SES_COST_PAIR_CLASS}>
          <SesCostCalculatorCount tool={tool} face={SES_RECEIVED_FACE} />
          <SesCostCalculatorCount tool={tool} face={SES_RECEIVED_SIZE_FACE} />
        </div>
        <SesCostCalculatorSwitch tool={tool} face={SES_MAIL_MANAGER_FACE} />
        {tool.switches.mailManager ? (
          <SesCostCalculatorCount tool={tool} face={SES_ENDPOINTS_FACE} />
        ) : null}
      </section>
      <section className={SES_COST_GROUP_CLASS}>
        <h3 className={SES_COST_GROUP_TITLE_CLASS}>
          {m['site.tools.sesCostCalculator.groupExtras']()}
        </h3>
        {SES_EXTRA_SWITCHES.map((face) => (
          <SesCostCalculatorSwitch key={face.id} tool={tool} face={face} />
        ))}
        <div className={SES_COST_TRIO_CLASS}>
          {SES_EXTRA_FACES.map((face) => (
            <SesCostCalculatorCount key={face.id} tool={tool} face={face} />
          ))}
        </div>
        <p className="text-muted-foreground text-xs leading-4">
          {m['site.tools.sesCostCalculator.extrasLine']()}
        </p>
      </section>
      <section className={SES_COST_GROUP_CLASS}>
        <h3 className={SES_COST_GROUP_TITLE_CLASS}>
          {m['site.tools.sesCostCalculator.groupAccount']()}
        </h3>
        <SesCostCalculatorSwitch tool={tool} face={SES_FREE_TIER_FACE} />
      </section>
    </div>
  )
}
