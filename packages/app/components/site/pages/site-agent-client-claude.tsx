import { SiteAgentClient } from '@/components/site/pages/site-agent-client'
import { SITE_AGENT_CLAUDE_GUIDE } from '@/constants/site-agent-client-claude'

export function SiteAgentClientClaude() {
  return <SiteAgentClient guide={SITE_AGENT_CLAUDE_GUIDE} />
}
