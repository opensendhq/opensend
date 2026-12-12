import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteContributeFiles } from '@/types/interfaces/site-contribute'
import {
  BookOpenText,
  CheckSquare,
  Database,
  DownloadSimple,
  GitBranch,
  GitCommit,
  GitFork,
  Key,
  Play,
  Scales,
  SealCheck,
  UserCircle,
} from '@phosphor-icons/react'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_REPOSITORY_NAME,
  PRODUCT_REPOSITORY_URL,
} from '@repo/api/constants/product-config'
import { GITHUB_WEB_PATHS } from '@repo/api/constants/vendor-paths'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_CONTRIBUTE_FILES: SiteContributeFiles = {
  CONTRIBUTING_MD: 'CONTRIBUTING.md',
  CODE_OF_CONDUCT_MD: 'CODE_OF_CONDUCT.md',
}

export const SITE_CONTRIBUTE_GUIDE_URL: string = `${PRODUCT_REPOSITORY_URL}${fillPath(GITHUB_WEB_PATHS.FILE, { file: SITE_CONTRIBUTE_FILES.CONTRIBUTING_MD })}`

export const SITE_CONTRIBUTE_CONDUCT_URL: string = `${PRODUCT_REPOSITORY_URL}${fillPath(GITHUB_WEB_PATHS.FILE, { file: SITE_CONTRIBUTE_FILES.CODE_OF_CONDUCT_MD })}`

export const SITE_CONTRIBUTE_ISSUE_URL: string = `${PRODUCT_REPOSITORY_URL}${GITHUB_WEB_PATHS.NEW_ISSUE}`

export const SITE_CONTRIBUTE_SECURITY_URL: string = `${PRODUCT_REPOSITORY_URL}${GITHUB_WEB_PATHS.SECURITY_POLICY}`

export const SITE_CONTRIBUTE_CLONE: string = [
  `git clone ${PRODUCT_REPOSITORY_URL}`,
  `cd ${PRODUCT_REPOSITORY_NAME}`,
  'bun install',
  'bun run envless login',
  'bun run envless passphrase set',
  'bun run env:setup',
  'bun run dev:contributor',
].join('\n')

export const SITE_CONTRIBUTE_FACTS: HomepageFact[] = [
  {
    id: 'licence',
    icon: Scales,
    title: () => m['site.contribute.factLicenceTitle'](),
    line: () => m['site.contribute.factLicenceLine'](),
  },
  {
    id: 'branch',
    icon: GitBranch,
    title: () => m['site.contribute.factBranchTitle'](),
    line: () => m['site.contribute.factBranchLine'](),
  },
  {
    id: 'docs',
    icon: BookOpenText,
    title: () => m['site.contribute.factDocsTitle'](),
    line: () => m['site.contribute.factDocsLine'](),
  },
  {
    id: 'hooks',
    icon: SealCheck,
    title: () => m['site.contribute.factHooksTitle'](),
    line: () => m['site.contribute.factHooksLine'](),
  },
]

export const SITE_CONTRIBUTE_RUN_STEPS: HomepageFact[] = [
  {
    id: 'clone',
    icon: DownloadSimple,
    title: () => m['site.contribute.runCloneTitle'](),
    line: () => m['site.contribute.runCloneLine'](),
  },
  {
    id: 'envless',
    icon: Key,
    title: () => m['site.contribute.runEnvlessTitle'](),
    line: () => m['site.contribute.runEnvlessLine'](),
  },
  {
    id: 'setup',
    icon: Database,
    title: () => m['site.contribute.runSetupTitle'](),
    line: () => m['site.contribute.runSetupLine'](),
  },
  {
    id: 'start',
    icon: Play,
    title: () => m['site.contribute.runStartTitle'](),
    line: () => m['site.contribute.runStartLine'](),
  },
]

export const SITE_CONTRIBUTE_PULL_FACTS: HomepageFact[] = [
  {
    id: 'fork',
    icon: GitFork,
    title: () => m['site.contribute.pullForkTitle'](),
    line: () => m['site.contribute.pullForkLine'](),
  },
  {
    id: 'subject',
    icon: GitCommit,
    title: () => m['site.contribute.pullSubjectTitle'](),
    line: () => m['site.contribute.pullSubjectLine'](),
  },
  {
    id: 'checks',
    icon: CheckSquare,
    title: () => m['site.contribute.pullChecksTitle'](),
    line: () => m['site.contribute.pullChecksLine'](),
  },
  {
    id: 'credit',
    icon: UserCircle,
    title: () => m['site.contribute.pullCreditTitle'](),
    line: () => m['site.contribute.pullCreditLine'](),
  },
]
