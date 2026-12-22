import { DOCS_HEADS } from '@/constants/docs-heads'
import {
  DOCS_HOSTING_BOOT_FILE,
  DOCS_HOSTING_BY_HAND,
  DOCS_HOSTING_CLOUD_SECTION,
  DOCS_HOSTING_CONTAINERS,
  DOCS_HOSTING_CONTAINERS_SECTION,
  DOCS_HOSTING_DIGITALOCEAN,
  DOCS_HOSTING_HETZNER,
  DOCS_HOSTING_INSTALL,
  DOCS_HOSTING_INSTALL_SECTION,
  DOCS_HOSTING_ONE_LINE,
  DOCS_HOSTING_PLATFORMS_SECTION,
  DOCS_HOSTING_RUN_IMAGE,
} from '@/constants/docs-hosting'
import {
  HOMEPAGE_HOST_DIGITALOCEAN,
  HOMEPAGE_HOST_FLY,
  HOMEPAGE_HOST_HETZNER,
} from '@/constants/homepage-hosts'
import { homepageMark } from '@/lib/homepage-mark'
import type {
  HomepageInstallFiles,
  HomepageInstallWay,
  HomepageInstallWayIds,
} from '@/types/interfaces/homepage-install'
import type { HomepageInstallWayId } from '@/types/types/homepage-install'
import { Cube, HardDrive, TerminalWindow } from '@phosphor-icons/react'
import { docsPagePath } from '@repo/api/constants/docs-paths'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { GITHUB_WEB_PATHS } from '@repo/api/constants/vendor-paths'
import { m } from '@repo/messages/paraglide/messages'

export const HOMEPAGE_INSTALL_WAY_IDS: HomepageInstallWayIds = {
  SERVER: 'server',
  COMPOSE: 'compose',
  HETZNER: 'hetzner',
  DIGITALOCEAN: 'digitalocean',
  COOLIFY: 'coolify',
  FLY: 'fly',
  PLATFORM: 'platform',
  BARE: 'bare',
}

export const HOMEPAGE_INSTALL_DEFAULT_WAY: HomepageInstallWayId = HOMEPAGE_INSTALL_WAY_IDS.SERVER

export const HOMEPAGE_INSTALL_FILES: HomepageInstallFiles = {
  COMPOSE: 'compose.yaml',
  COOLIFY: 'coolify.yaml',
  INSTALLER: 'install.sh',
}

export const HOMEPAGE_INSTALL_FLAG: string = ' --'

export const HOMEPAGE_INSTALL_FLAG_LINE: string = ' \\\n  --'

export const HOMEPAGE_INSTALL_DOCKER_NAME: string = 'Docker'

export const HOMEPAGE_INSTALL_COOLIFY_NAME: string = 'Coolify'

export const HOMEPAGE_INSTALL_COOLIFY_CODE: string = 'SERVICE_PASSWORD_SETUPCODE'

export const HOMEPAGE_INSTALL_MARKS: string[] = [
  'docker',
  HOMEPAGE_INSTALL_WAY_IDS.HETZNER,
  HOMEPAGE_INSTALL_WAY_IDS.DIGITALOCEAN,
  HOMEPAGE_INSTALL_WAY_IDS.COOLIFY,
]

export const homepageInstallFlags = (command: string): string =>
  command.replaceAll(HOMEPAGE_INSTALL_FLAG, HOMEPAGE_INSTALL_FLAG_LINE)

export const homepageInstallGuide = (section: string): string =>
  `${docsPagePath(DOCS_HEADS.HOSTING.slug)}#${section}`

export const homepageInstallFile = (file: string): string =>
  `${PRODUCT_REPOSITORY_URL}${fillPath(GITHUB_WEB_PATHS.DEPLOY_FILE, { file })}`

export const HOMEPAGE_INSTALL_WAYS: HomepageInstallWay[] = [
  {
    id: HOMEPAGE_INSTALL_WAY_IDS.SERVER,
    icon: TerminalWindow,
    name: () => m['homepage.install.serverName'](),
    recipe: {
      title: () => m['site.selfHost.installLineTitle'](),
      line: () => m['site.selfHost.installLineBody'](),
      commands: [
        {
          id: 'line',
          caption: () => m['site.selfHost.heroTerminal'](),
          code: DOCS_HOSTING_ONE_LINE,
        },
      ],
      guide: homepageInstallGuide(DOCS_HOSTING_CONTAINERS_SECTION),
    },
  },
  {
    id: HOMEPAGE_INSTALL_WAY_IDS.COMPOSE,
    icon: homepageMark('docker'),
    name: () => HOMEPAGE_INSTALL_DOCKER_NAME,
    recipe: {
      title: () => m['homepage.install.composeTitle'](),
      line: () => m['homepage.install.composeLine']({ file: HOMEPAGE_INSTALL_FILES.COMPOSE }),
      commands: [
        {
          id: 'compose',
          caption: () =>
            m['homepage.install.composeCaption']({ file: HOMEPAGE_INSTALL_FILES.COMPOSE }),
          code: DOCS_HOSTING_CONTAINERS,
        },
      ],
      file: HOMEPAGE_INSTALL_FILES.COMPOSE,
      guide: homepageInstallGuide(DOCS_HOSTING_CONTAINERS_SECTION),
    },
  },
  {
    id: HOMEPAGE_INSTALL_WAY_IDS.HETZNER,
    icon: homepageMark(HOMEPAGE_INSTALL_WAY_IDS.HETZNER),
    name: () => HOMEPAGE_HOST_HETZNER.name,
    recipe: {
      title: () => m['site.selfHost.installBootTitle'](),
      line: () =>
        m['homepage.install.bootLine']({
          file: DOCS_HOSTING_BOOT_FILE,
          host: HOMEPAGE_HOST_HETZNER.name,
        }),
      commands: [
        {
          id: 'hetzner',
          caption: () => m['homepage.install.bootCaption'](),
          code: homepageInstallFlags(DOCS_HOSTING_HETZNER),
        },
      ],
      file: DOCS_HOSTING_BOOT_FILE,
      guide: homepageInstallGuide(DOCS_HOSTING_CLOUD_SECTION),
    },
  },
  {
    id: HOMEPAGE_INSTALL_WAY_IDS.DIGITALOCEAN,
    icon: homepageMark(HOMEPAGE_INSTALL_WAY_IDS.DIGITALOCEAN),
    name: () => HOMEPAGE_HOST_DIGITALOCEAN.name,
    recipe: {
      title: () => m['site.selfHost.installBootTitle'](),
      line: () =>
        m['homepage.install.bootLine']({
          file: DOCS_HOSTING_BOOT_FILE,
          host: HOMEPAGE_HOST_DIGITALOCEAN.name,
        }),
      commands: [
        {
          id: 'digitalocean',
          caption: () => m['homepage.install.bootCaption'](),
          code: homepageInstallFlags(DOCS_HOSTING_DIGITALOCEAN),
        },
      ],
      file: DOCS_HOSTING_BOOT_FILE,
      guide: homepageInstallGuide(DOCS_HOSTING_CLOUD_SECTION),
    },
  },
  {
    id: HOMEPAGE_INSTALL_WAY_IDS.COOLIFY,
    icon: homepageMark(HOMEPAGE_INSTALL_WAY_IDS.COOLIFY),
    name: () => HOMEPAGE_INSTALL_COOLIFY_NAME,
    recipe: {
      title: () => m['homepage.install.coolifyTitle'](),
      line: () =>
        m['homepage.install.coolifyLine']({
          file: HOMEPAGE_INSTALL_FILES.COOLIFY,
          code: HOMEPAGE_INSTALL_COOLIFY_CODE,
        }),
      note: () => m['homepage.install.portsNote']({ platform: HOMEPAGE_INSTALL_COOLIFY_NAME }),
      commands: [],
      file: HOMEPAGE_INSTALL_FILES.COOLIFY,
      guide: homepageInstallGuide(DOCS_HOSTING_PLATFORMS_SECTION),
    },
  },
  {
    id: HOMEPAGE_INSTALL_WAY_IDS.FLY,
    icon: homepageMark(HOMEPAGE_INSTALL_WAY_IDS.FLY),
    name: () => HOMEPAGE_HOST_FLY.name,
  },
  {
    id: HOMEPAGE_INSTALL_WAY_IDS.PLATFORM,
    icon: Cube,
    name: () => m['homepage.install.platformName'](),
    recipe: {
      title: () => m['homepage.install.platformTitle'](),
      line: () => m['homepage.install.platformLine'](),
      note: () => m['homepage.install.portsNote']({ platform: HOMEPAGE_INSTALL_COOLIFY_NAME }),
      commands: [
        {
          id: 'image',
          caption: () => m['homepage.install.platformCaption'](),
          code: DOCS_HOSTING_RUN_IMAGE,
        },
      ],
      guide: homepageInstallGuide(DOCS_HOSTING_PLATFORMS_SECTION),
    },
  },
  {
    id: HOMEPAGE_INSTALL_WAY_IDS.BARE,
    icon: HardDrive,
    name: () => m['homepage.install.bareName'](),
    recipe: {
      title: () => m['homepage.install.bareTitle'](),
      line: () => m['homepage.install.bareLine']({ file: HOMEPAGE_INSTALL_FILES.INSTALLER }),
      commands: [
        {
          id: 'installer',
          caption: () =>
            m['homepage.install.bareCaption']({ file: HOMEPAGE_INSTALL_FILES.INSTALLER }),
          code: DOCS_HOSTING_INSTALL,
        },
        {
          id: 'hand',
          caption: () => m['homepage.install.handCaption'](),
          code: DOCS_HOSTING_BY_HAND,
        },
      ],
      file: HOMEPAGE_INSTALL_FILES.INSTALLER,
      guide: homepageInstallGuide(DOCS_HOSTING_INSTALL_SECTION),
    },
  },
]

export const HOMEPAGE_INSTALL_TILE_CLASS: string =
  'bg-muted ring-card transition-hover group-hover/install:ring-accent'

export const HOMEPAGE_INSTALL_MENU_CLASS: string =
  'flex max-h-[calc(100dvh-8rem)] w-[42rem] max-w-[calc(100vw-1.5rem)] flex-col'

export const HOMEPAGE_INSTALL_SNIPPET_CLASS: string =
  'rounded-none border-x-0 border-b-0 shadow-none ds:rounded-none [&_figcaption]:pl-5 [&_figcaption]:pr-3 [&_pre]:px-5 [&_pre]:whitespace-pre-wrap [&_pre]:[overflow-wrap:anywhere]'
