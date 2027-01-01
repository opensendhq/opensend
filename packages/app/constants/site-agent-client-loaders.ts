import type { SitePageLoader } from '@/types/interfaces/site'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'

const agent = (slug: string): string => fillPath(APP_PATHS.AGENT_CLIENT, { client: slug })

export const SITE_AGENT_CLIENT_LOADERS: Record<string, SitePageLoader> = {
  [agent('claude')]: () =>
    import('@/components/site/pages/site-agent-client-claude').then((module) => ({
      default: module.SiteAgentClientClaude,
    })),
  [agent('chatgpt')]: () =>
    import('@/components/site/pages/site-agent-client-chatgpt').then((module) => ({
      default: module.SiteAgentClientChatgpt,
    })),
  [agent('claude-code')]: () =>
    import('@/components/site/pages/site-agent-client-claude-code').then((module) => ({
      default: module.SiteAgentClientClaudeCode,
    })),
  [agent('cursor')]: () =>
    import('@/components/site/pages/site-agent-client-cursor').then((module) => ({
      default: module.SiteAgentClientCursor,
    })),
  [agent('codex')]: () =>
    import('@/components/site/pages/site-agent-client-codex').then((module) => ({
      default: module.SiteAgentClientCodex,
    })),
  [agent('github-copilot')]: () =>
    import('@/components/site/pages/site-agent-client-github-copilot').then((module) => ({
      default: module.SiteAgentClientGithubCopilot,
    })),
  [agent('gemini-cli')]: () =>
    import('@/components/site/pages/site-agent-client-gemini-cli').then((module) => ({
      default: module.SiteAgentClientGeminiCli,
    })),
  [agent('v0')]: () =>
    import('@/components/site/pages/site-agent-client-v0').then((module) => ({
      default: module.SiteAgentClientV0,
    })),
  [agent('bolt')]: () =>
    import('@/components/site/pages/site-agent-client-bolt').then((module) => ({
      default: module.SiteAgentClientBolt,
    })),
  [agent('lovable')]: () =>
    import('@/components/site/pages/site-agent-client-lovable').then((module) => ({
      default: module.SiteAgentClientLovable,
    })),
  [agent('replit')]: () =>
    import('@/components/site/pages/site-agent-client-replit').then((module) => ({
      default: module.SiteAgentClientReplit,
    })),
}
