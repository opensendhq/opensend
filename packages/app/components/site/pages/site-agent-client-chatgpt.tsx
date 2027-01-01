import { SiteAgentClient } from '@/components/site/pages/site-agent-client'
import { SITE_AGENT_CHATGPT_GUIDE } from '@/constants/site-agent-client-chatgpt'

export function SiteAgentClientChatgpt() {
  return <SiteAgentClient guide={SITE_AGENT_CHATGPT_GUIDE} />
}
