import { SiteAgentClient } from '@/components/site/pages/site-agent-client'
import { SITE_AGENT_CLAUDE_CODE_GUIDE } from '@/constants/site-agent-client-claude-code'

export function SiteAgentClientClaudeCode() {
  return <SiteAgentClient guide={SITE_AGENT_CLAUDE_CODE_GUIDE} />
}
