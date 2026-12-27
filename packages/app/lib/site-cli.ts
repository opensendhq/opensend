import { DOCS_FACES } from '@/constants/docs'
import { docsFaceResourcePath } from '@/constants/docs-faces'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { SITE_CLI_BIN, SITE_CLI_CLIENT_MARKS } from '@/constants/site-cli'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteCliClient, SiteCliGroup } from '@/types/interfaces/site-cli'
import { Package, ShieldCheck, TerminalWindow, UserSwitch } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const siteCliGroups = (): SiteCliGroup[] =>
  DOCS_RESOURCES.flatMap(({ id, title, methods }) => {
    const count = methods.filter((method) => method.command).length
    return count ? [{ id, title, count, to: docsFaceResourcePath(DOCS_FACES.CLI, id) }] : []
  })

export const siteCliCommandCount = (): number =>
  siteCliGroups().reduce((total, group) => total + group.count, 0)

export const siteCliClients = (): SiteCliClient[] =>
  DOCS_FACTS.cli.clients.map(({ id, typed, name }) => ({
    id,
    name,
    mark: SITE_CLI_CLIENT_MARKS[id] ?? '',
    command: `${SITE_CLI_BIN} mcp config ${typed}`,
  }))

export const siteCliFacts = (): HomepageFact[] => [
  {
    id: 'commands',
    icon: TerminalWindow,
    title: () => m['site.cli.factCommandsTitle']({ count: siteCliCommandCount() }),
    line: () => m['site.cli.factCommandsLine'](),
  },
  {
    id: 'install',
    icon: Package,
    title: () => m['site.cli.factInstallTitle'](),
    line: () => m['site.cli.factInstallLine'](),
  },
  {
    id: 'profiles',
    icon: UserSwitch,
    title: () => m['site.cli.factProfilesTitle'](),
    line: () => m['site.cli.factProfilesLine'](),
  },
  {
    id: 'careful',
    icon: ShieldCheck,
    title: () => m['site.cli.factCarefulTitle'](),
    line: () => m['site.cli.factCarefulLine'](),
  },
]
