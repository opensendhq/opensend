import { SiteAgentClient } from '@/components/site/pages/site-agent-client'
import { SITE_AGENT_GITHUB_COPILOT_GUIDE } from '@/constants/site-agent-client-github-copilot'

export function SiteAgentClientGithubCopilot() {
  return <SiteAgentClient guide={SITE_AGENT_GITHUB_COPILOT_GUIDE} />
}
