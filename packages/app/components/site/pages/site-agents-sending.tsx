import { SiteCard } from '@/components/site/site-card'
import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import { siteAgentSendingTools, siteAgentToolCount } from '@/constants/site-agent-clients'
import { Key } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function SiteAgentsSending() {
  const tools = siteAgentSendingTools()

  return (
    <SiteCard icon={Key} title={m['site.agents.sendingTitle']()} className="shadow-overlay">
      <ul className="flex flex-wrap gap-1.5">
        {tools.map((tool) => (
          <li key={tool}>
            <code className={HOMEPAGE_CODE_CHIP_CLASS}>{tool}</code>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-4 text-[14px] leading-6">
        {m['site.agents.sendingLine']({ count: tools.length, total: siteAgentToolCount() })}
      </p>
    </SiteCard>
  )
}
