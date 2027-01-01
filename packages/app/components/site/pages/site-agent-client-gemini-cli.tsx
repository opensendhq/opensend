import { SiteAgentClient } from '@/components/site/pages/site-agent-client'
import { SITE_AGENT_GEMINI_CLI_GUIDE } from '@/constants/site-agent-client-gemini-cli'

export function SiteAgentClientGeminiCli() {
  return <SiteAgentClient guide={SITE_AGENT_GEMINI_CLI_GUIDE} />
}
