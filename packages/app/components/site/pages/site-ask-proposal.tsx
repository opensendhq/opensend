import { SITE_ASK_DOMAIN } from '@/constants/site-ask'
import { DASHBOARD_REGION_LABELS } from '@/constants/dashboard-live'
import type { SiteAskProposalProps } from '@/types/interfaces/site-ask'
import { Globe } from '@phosphor-icons/react'
import { DASHBOARD_REGIONS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { AskActionCard } from '@repo/ui/components/ask-action-card'
import { AskMessage } from '@repo/ui/components/ask-panel/ask-message'
import { PropertyList } from '@repo/ui/components/property-list'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import { useState } from 'react'

export function SiteAskProposal({ confirmed = false }: SiteAskProposalProps) {
  const [done, setDone] = useState(confirmed)

  return (
    <div
      aria-label={m['site.ask.proposalLabel']()}
      role="group"
      className="bg-sidebar rounded-surface shadow-raised flex min-w-0 flex-col gap-4 border p-3"
    >
      <AskMessage
        pendingLabel=""
        message={{
          id: 'prompt',
          role: ASK_ROLES.USER,
          content: m['site.ask.proposalPrompt'](),
        }}
      />
      <AskMessage
        pendingLabel=""
        message={{
          id: 'answer',
          role: ASK_ROLES.ASSISTANT,
          content: (
            <div className="space-y-3">
              <p>{m['site.ask.proposalAnswer']()}</p>
              <AskActionCard
                icon={Globe}
                title={m['site.ask.proposalTitle']()}
                description={m['site.ask.proposalNote']()}
                confirmLabel={m['site.ask.proposalConfirm']()}
                doneLabel={m['site.ask.proposalDone']()}
                done={done}
                onConfirm={() => setDone(true)}
              >
                <PropertyList
                  columns={2}
                  className="gap-y-3"
                  items={[
                    {
                      id: 'domain',
                      label: m['site.ask.proposalName'](),
                      value: SITE_ASK_DOMAIN,
                      mono: true,
                    },
                    {
                      id: 'region',
                      label: m['site.ask.proposalRegion'](),
                      value: DASHBOARD_REGION_LABELS[DASHBOARD_REGIONS.US_EAST_1]?.(),
                    },
                  ]}
                />
              </AskActionCard>
            </div>
          ),
        }}
      />
    </div>
  )
}
