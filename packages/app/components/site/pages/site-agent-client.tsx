import { SiteAgentClientPage } from '@/components/site/pages/site-agent-client-page'
import { SitePending } from '@/components/site/site-pending'
import { siteAgentClientOf } from '@/constants/site-agent-clients'
import { SitePageContext } from '@/lib/site-page-context'
import type { SiteAgentClientProps } from '@/types/interfaces/site-agent-clients'
import { use } from 'react'

export function SiteAgentClient({ guide }: SiteAgentClientProps) {
  const page = use(SitePageContext)
  const client = siteAgentClientOf(page?.link.id ?? '')

  if (!client) return <SitePending />

  return <SiteAgentClientPage client={client} name={page?.link.title() ?? ''} guide={guide} />
}
