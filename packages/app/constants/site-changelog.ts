import {
  Browser,
  Code,
  FlowArrow,
  HardDrives,
  Layout,
  Megaphone,
  PaperPlaneTilt,
  Robot,
  SlidersHorizontal,
  UsersThree,
} from '@phosphor-icons/react'
import {
  SITE_CHANGELOG_AREAS,
  SITE_CHANGELOG_CLI_PATH,
  SITE_CHANGELOG_DOTNET_PATH,
  SITE_CHANGELOG_GO_PATH,
  SITE_CHANGELOG_JAVA_PATH,
  SITE_CHANGELOG_KINDS,
  SITE_CHANGELOG_LARAVEL_PATH,
  SITE_CHANGELOG_RUST_PATH,
  SITE_CHANGELOG_PHP_PATH,
  SITE_CHANGELOG_PYTHON_PATH,
  SITE_CHANGELOG_RUBY_PATH,
  SITE_CHANGELOG_SDK_PATH,
  SITE_CHANGELOG_SERVER_PATH,
  SITE_CHANGELOG_TRACK_ICONS,
  SITE_CHANGELOG_TRACKS,
} from '@/constants/site-changelog-sets'
import type {
  SiteChangelogAreaDetail,
  SiteChangelogKindDetail,
  SiteChangelogProblems,
  SiteChangelogTrackDetail,
} from '@/types/interfaces/site-changelog'
import type {
  SiteChangelogArea,
  SiteChangelogKind,
  SiteChangelogTrack,
} from '@/types/types/site-changelog'
import { SITE_CHANGELOG_PLATFORM } from '@/constants/site-changelog-platform'
import { SITE_CHANGELOG_SDK } from '@/constants/site-changelog-sdk'
import { SITE_CHANGELOG_CLI } from '@/constants/site-changelog-cli'
import { SITE_CHANGELOG_PYTHON } from '@/constants/site-changelog-python'
import { SITE_CHANGELOG_RUBY } from '@/constants/site-changelog-ruby'
import { SITE_CHANGELOG_GO } from '@/constants/site-changelog-go'
import { SITE_CHANGELOG_PHP } from '@/constants/site-changelog-php'
import { SITE_CHANGELOG_LARAVEL } from '@/constants/site-changelog-laravel'
import { SITE_CHANGELOG_JAVA } from '@/constants/site-changelog-java'
import { SITE_CHANGELOG_DOTNET } from '@/constants/site-changelog-dotnet'
import { SITE_CHANGELOG_RUST } from '@/constants/site-changelog-rust'
import { SITE_CHANGELOG_SERVER } from '@/constants/site-changelog-server'
import { PRODUCT_NAME, PRODUCT_SERVER_PACKAGE } from '@repo/api/constants/product-config'
import { PRODUCT_SERVER_VERSION } from '@repo/api/constants/server-package'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

const npmStatus = (published: boolean, version: string): string =>
  published ? m['site.changelog.statusOn']({ version }) : m['site.changelog.statusOff']({ version })

const versionRest = (published: boolean, subject: string, version: string): string =>
  published
    ? m['site.changelog.versionRestOn']({ subject, version })
    : m['site.changelog.versionRestOff']({ subject, version })

const npmChip = (published: boolean): string =>
  published ? m['site.changelog.onNpm']() : m['site.changelog.notOnNpm']()

const pypiStatus = (published: boolean, version: string): string =>
  published
    ? m['site.changelog.pypiStatusOn']({ version })
    : m['site.changelog.pypiStatusOff']({ version })

const pypiRest = (published: boolean, subject: string, version: string): string =>
  published
    ? m['site.changelog.pypiRestOn']({ subject, version })
    : m['site.changelog.pypiRestOff']({ subject, version })

const pypiChip = (published: boolean): string =>
  published ? m['site.changelog.onPypi']() : m['site.changelog.notOnPypi']()

const gemStatus = (published: boolean, version: string): string =>
  published
    ? m['site.changelog.gemStatusOn']({ version })
    : m['site.changelog.gemStatusOff']({ version })

const gemRest = (published: boolean, subject: string, version: string): string =>
  published
    ? m['site.changelog.gemRestOn']({ subject, version })
    : m['site.changelog.gemRestOff']({ subject, version })

const gemChip = (published: boolean): string =>
  published ? m['site.changelog.onRubygems']() : m['site.changelog.notOnRubygems']()

const goStatus = (published: boolean, version: string): string =>
  published
    ? m['site.changelog.goStatusOn']({ version })
    : m['site.changelog.goStatusOff']({ version })

const goRest = (published: boolean, subject: string, version: string): string =>
  published
    ? m['site.changelog.goRestOn']({ subject, version })
    : m['site.changelog.goRestOff']({ subject, version })

const goChip = (published: boolean): string =>
  published ? m['site.changelog.published']() : m['site.changelog.notPublished']()

const packagistStatus = (published: boolean, version: string): string =>
  published
    ? m['site.changelog.packagistStatusOn']({ version })
    : m['site.changelog.packagistStatusOff']({ version })

const packagistRest = (published: boolean, subject: string, version: string): string =>
  published
    ? m['site.changelog.packagistRestOn']({ subject, version })
    : m['site.changelog.packagistRestOff']({ subject, version })

const packagistChip = (published: boolean): string =>
  published ? m['site.changelog.onPackagist']() : m['site.changelog.notOnPackagist']()

const registryStatus = (registry: string, published: boolean, version: string): string =>
  published
    ? m['site.changelog.registryStatusOn']({ version, registry })
    : m['site.changelog.registryStatusOff']({ version, registry })

const registryRest = (
  registry: string,
  published: boolean,
  subject: string,
  version: string,
): string =>
  published
    ? m['site.changelog.registryRestOn']({ subject, version, registry })
    : m['site.changelog.registryRestOff']({ subject, version, registry })

const registryChip = (registry: string, published: boolean): string =>
  published
    ? m['site.changelog.onRegistry']({ registry })
    : m['site.changelog.notOnRegistry']({ registry })

export const SITE_CHANGELOG_AREA_DETAILS: Record<SiteChangelogArea, SiteChangelogAreaDetail> = {
  [SITE_CHANGELOG_AREAS.EMAILS]: {
    label: () => m['site.changelog.areaEmails'](),
    icon: PaperPlaneTilt,
  },
  [SITE_CHANGELOG_AREAS.TEMPLATES]: {
    label: () => m['site.changelog.areaTemplates'](),
    icon: Layout,
  },
  [SITE_CHANGELOG_AREAS.BROADCASTS]: {
    label: () => m['site.changelog.areaBroadcasts'](),
    icon: Megaphone,
  },
  [SITE_CHANGELOG_AREAS.AUDIENCES]: {
    label: () => m['site.changelog.areaAudiences'](),
    icon: UsersThree,
  },
  [SITE_CHANGELOG_AREAS.AUTOMATIONS]: {
    label: () => m['site.changelog.areaAutomations'](),
    icon: FlowArrow,
  },
  [SITE_CHANGELOG_AREAS.AGENTS]: { label: () => m['site.changelog.areaAgents'](), icon: Robot },
  [SITE_CHANGELOG_AREAS.DEVELOPERS]: {
    label: () => m['site.changelog.areaDevelopers'](),
    icon: Code,
  },
  [SITE_CHANGELOG_AREAS.OPERATIONS]: {
    label: () => m['site.changelog.areaOperations'](),
    icon: SlidersHorizontal,
  },
  [SITE_CHANGELOG_AREAS.HOSTING]: {
    label: () => m['site.changelog.areaHosting'](),
    icon: HardDrives,
  },
  [SITE_CHANGELOG_AREAS.SITE]: { label: () => m['site.changelog.areaSite'](), icon: Browser },
}

export const SITE_CHANGELOG_KIND_DETAILS: Record<SiteChangelogKind, SiteChangelogKindDetail> = {
  [SITE_CHANGELOG_KINDS.BREAKING]: {
    label: () => m['site.changelog.kindBreaking'](),
    mark: 'bg-warning-text',
  },
  [SITE_CHANGELOG_KINDS.NEW]: { label: () => m['site.changelog.kindNew'](), mark: 'bg-foreground' },
  [SITE_CHANGELOG_KINDS.IMPROVED]: {
    label: () => m['site.changelog.kindImproved'](),
    mark: 'bg-gray-a8',
  },
  [SITE_CHANGELOG_KINDS.FIXED]: {
    label: () => m['site.changelog.kindFixed'](),
    mark: 'ring-foreground ring-[1.5px] ring-inset',
  },
}

export const SITE_CHANGELOG_KIND_ORDER: SiteChangelogKind[] = [
  SITE_CHANGELOG_KINDS.BREAKING,
  SITE_CHANGELOG_KINDS.NEW,
  SITE_CHANGELOG_KINDS.IMPROVED,
  SITE_CHANGELOG_KINDS.FIXED,
]

export const SITE_CHANGELOG_TRACK_ORDER: SiteChangelogTrack[] = [
  SITE_CHANGELOG_TRACKS.PLATFORM,
  SITE_CHANGELOG_TRACKS.SDK,
  SITE_CHANGELOG_TRACKS.PYTHON,
  SITE_CHANGELOG_TRACKS.RUBY,
  SITE_CHANGELOG_TRACKS.GO,
  SITE_CHANGELOG_TRACKS.PHP,
  SITE_CHANGELOG_TRACKS.LARAVEL,
  SITE_CHANGELOG_TRACKS.JAVA,
  SITE_CHANGELOG_TRACKS.DOTNET,
  SITE_CHANGELOG_TRACKS.RUST,
  SITE_CHANGELOG_TRACKS.CLI,
  SITE_CHANGELOG_TRACKS.SERVER,
]

export const SITE_CHANGELOG_INSTALL_HASH: string = '#install'

export const SITE_CHANGELOG_PYTHON_HASH: string = '#python'

export const SITE_CHANGELOG_RUBY_HASH: string = '#ruby'

export const SITE_CHANGELOG_GO_HASH: string = '#go'

export const SITE_CHANGELOG_PHP_HASH: string = '#php'

export const SITE_CHANGELOG_LARAVEL_HASH: string = '#laravel'

export const SITE_CHANGELOG_JAVA_HASH: string = '#java'

export const SITE_CHANGELOG_MAVEN_CENTRAL: string = 'Maven Central'

export const SITE_CHANGELOG_DOTNET_HASH: string = '#dotnet'

export const SITE_CHANGELOG_NUGET: string = 'NuGet'

export const SITE_CHANGELOG_RUST_HASH: string = '#rust'

export const SITE_CHANGELOG_CRATES: string = 'crates.io'

export const SITE_CHANGELOG_VERSION_PREFIX: string = 'v'

export const SITE_CHANGELOG_VERSION_PATTERN: RegExp = /^\d+\.\d+\.\d+$/

export const SITE_CHANGELOG_VERSION_SEPARATOR: string = '.'

export const SITE_CHANGELOG_SECURE_START: string = 'https://'

export const SITE_CHANGELOG_CODE_HTML: string = '<code>$1</code>'

export const SITE_CHANGELOG_TRACK_DETAILS: Record<SiteChangelogTrack, SiteChangelogTrackDetail> = {
  [SITE_CHANGELOG_TRACKS.PLATFORM]: {
    track: SITE_CHANGELOG_TRACKS.PLATFORM,
    path: APP_PATHS.CHANGELOG,
    feed: APP_PATHS.CHANGELOG_FEED,
    docs: APP_PATHS.DOCS,
    install: null,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.PLATFORM],
    label: () => m['site.changelog.trackPlatform'](),
    title: () => m['homepage.pages.changelogTitle'](),
    lead: () => m['site.changelog.platformLead'](),
    rest: () => m['site.changelog.platformRest']({ product: PRODUCT_NAME }),
    description: () => m['site.changelog.platformDescription']({ product: PRODUCT_NAME }),
    status: npmChip,
    feedTitle: () => m['site.changelog.feedTitle']({ product: PRODUCT_NAME }),
    subject: null,
    version: null,
    releases: SITE_CHANGELOG_PLATFORM,
  },
  [SITE_CHANGELOG_TRACKS.SDK]: {
    track: SITE_CHANGELOG_TRACKS.SDK,
    path: SITE_CHANGELOG_SDK_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.SDK }),
    docs: docs('sdk'),
    install: `${docs('sdk')}${SITE_CHANGELOG_INSTALL_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.SDK],
    label: () => m['site.changelog.trackSdk'](),
    title: () => m['homepage.pages.changelogSdkTitle'](),
    lead: () => m['site.changelog.sdkLead'](),
    rest: (published) => versionRest(published, DOCS_INDEX.sdk.package, DOCS_INDEX.sdk.version),
    description: (published) =>
      m['site.changelog.sdkDescription']({
        subject: DOCS_INDEX.sdk.package,
        product: PRODUCT_NAME,
        status: npmStatus(published, DOCS_INDEX.sdk.version),
      }),
    status: npmChip,
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackSdk'](),
      }),
    subject: DOCS_INDEX.sdk.package,
    version: DOCS_INDEX.sdk.version,
    releases: SITE_CHANGELOG_SDK,
  },
  [SITE_CHANGELOG_TRACKS.PYTHON]: {
    track: SITE_CHANGELOG_TRACKS.PYTHON,
    path: SITE_CHANGELOG_PYTHON_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.PYTHON }),
    docs: docs('sdk'),
    install: `${docs('sdk')}${SITE_CHANGELOG_PYTHON_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.PYTHON],
    label: () => m['site.changelog.trackPython'](),
    title: () => m['homepage.pages.changelogPythonTitle'](),
    lead: () => m['site.changelog.pythonLead'](),
    rest: (published) =>
      pypiRest(published, DOCS_INDEX.languages.python.package, DOCS_INDEX.languages.python.version),
    description: (published) =>
      m['site.changelog.pythonDescription']({
        subject: DOCS_INDEX.languages.python.package,
        product: PRODUCT_NAME,
        status: pypiStatus(published, DOCS_INDEX.languages.python.version),
      }),
    status: pypiChip,
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackPython'](),
      }),
    subject: DOCS_INDEX.languages.python.package,
    version: DOCS_INDEX.languages.python.version,
    releases: SITE_CHANGELOG_PYTHON,
  },
  [SITE_CHANGELOG_TRACKS.RUBY]: {
    track: SITE_CHANGELOG_TRACKS.RUBY,
    path: SITE_CHANGELOG_RUBY_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.RUBY }),
    docs: docs('sdk'),
    install: `${docs('sdk')}${SITE_CHANGELOG_RUBY_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.RUBY],
    label: () => m['site.changelog.trackRuby'](),
    title: () => m['homepage.pages.changelogRubyTitle'](),
    lead: () => m['site.changelog.rubyLead'](),
    rest: (published) =>
      gemRest(published, DOCS_INDEX.languages.ruby.package, DOCS_INDEX.languages.ruby.version),
    description: (published) =>
      m['site.changelog.rubyDescription']({
        subject: DOCS_INDEX.languages.ruby.package,
        product: PRODUCT_NAME,
        status: gemStatus(published, DOCS_INDEX.languages.ruby.version),
      }),
    status: gemChip,
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackRuby'](),
      }),
    subject: DOCS_INDEX.languages.ruby.package,
    version: DOCS_INDEX.languages.ruby.version,
    releases: SITE_CHANGELOG_RUBY,
  },
  [SITE_CHANGELOG_TRACKS.GO]: {
    track: SITE_CHANGELOG_TRACKS.GO,
    path: SITE_CHANGELOG_GO_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.GO }),
    docs: docs('sdk'),
    install: `${docs('sdk')}${SITE_CHANGELOG_GO_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.GO],
    label: () => m['site.changelog.trackGo'](),
    title: () => m['homepage.pages.changelogGoTitle'](),
    lead: () => m['site.changelog.goLead'](),
    rest: (published) =>
      goRest(published, DOCS_INDEX.languages.go.package, DOCS_INDEX.languages.go.version),
    description: (published) =>
      m['site.changelog.goDescription']({
        subject: DOCS_INDEX.languages.go.package,
        product: PRODUCT_NAME,
        status: goStatus(published, DOCS_INDEX.languages.go.version),
      }),
    status: goChip,
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackGo'](),
      }),
    subject: DOCS_INDEX.languages.go.package,
    version: DOCS_INDEX.languages.go.version,
    releases: SITE_CHANGELOG_GO,
  },
  [SITE_CHANGELOG_TRACKS.PHP]: {
    track: SITE_CHANGELOG_TRACKS.PHP,
    path: SITE_CHANGELOG_PHP_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.PHP }),
    docs: docs('sdk'),
    install: `${docs('sdk')}${SITE_CHANGELOG_PHP_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.PHP],
    label: () => m['site.changelog.trackPhp'](),
    title: () => m['homepage.pages.changelogPhpTitle'](),
    lead: () => m['site.changelog.phpLead'](),
    rest: (published) =>
      packagistRest(published, DOCS_INDEX.languages.php.package, DOCS_INDEX.languages.php.version),
    description: (published) =>
      m['site.changelog.phpDescription']({
        subject: DOCS_INDEX.languages.php.package,
        product: PRODUCT_NAME,
        status: packagistStatus(published, DOCS_INDEX.languages.php.version),
      }),
    status: packagistChip,
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackPhp'](),
      }),
    subject: DOCS_INDEX.languages.php.package,
    version: DOCS_INDEX.languages.php.version,
    releases: SITE_CHANGELOG_PHP,
  },
  [SITE_CHANGELOG_TRACKS.LARAVEL]: {
    track: SITE_CHANGELOG_TRACKS.LARAVEL,
    path: SITE_CHANGELOG_LARAVEL_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.LARAVEL }),
    docs: docs('sdk'),
    install: `${docs('sdk')}${SITE_CHANGELOG_LARAVEL_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.LARAVEL],
    label: () => m['site.changelog.trackLaravel'](),
    title: () => m['homepage.pages.changelogLaravelTitle'](),
    lead: () => m['site.changelog.laravelLead'](),
    rest: (published) =>
      packagistRest(published, DOCS_INDEX.laravel.package, DOCS_INDEX.laravel.version),
    description: (published) =>
      m['site.changelog.laravelDescription']({
        subject: DOCS_INDEX.laravel.package,
        product: PRODUCT_NAME,
        status: packagistStatus(published, DOCS_INDEX.laravel.version),
      }),
    status: packagistChip,
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackLaravel'](),
      }),
    subject: DOCS_INDEX.laravel.package,
    version: DOCS_INDEX.laravel.version,
    releases: SITE_CHANGELOG_LARAVEL,
  },
  [SITE_CHANGELOG_TRACKS.JAVA]: {
    track: SITE_CHANGELOG_TRACKS.JAVA,
    path: SITE_CHANGELOG_JAVA_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.JAVA }),
    docs: docs('sdk'),
    install: `${docs('sdk')}${SITE_CHANGELOG_JAVA_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.JAVA],
    label: () => m['site.changelog.trackJava'](),
    title: () => m['homepage.pages.changelogJavaTitle'](),
    lead: () => m['site.changelog.javaLead'](),
    rest: (published) =>
      registryRest(
        SITE_CHANGELOG_MAVEN_CENTRAL,
        published,
        DOCS_INDEX.languages.java.package,
        DOCS_INDEX.languages.java.version,
      ),
    description: (published) =>
      m['site.changelog.javaDescription']({
        subject: DOCS_INDEX.languages.java.package,
        product: PRODUCT_NAME,
        status: registryStatus(
          SITE_CHANGELOG_MAVEN_CENTRAL,
          published,
          DOCS_INDEX.languages.java.version,
        ),
      }),
    status: (published) => registryChip(SITE_CHANGELOG_MAVEN_CENTRAL, published),
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackJava'](),
      }),
    subject: DOCS_INDEX.languages.java.package,
    version: DOCS_INDEX.languages.java.version,
    releases: SITE_CHANGELOG_JAVA,
  },
  [SITE_CHANGELOG_TRACKS.DOTNET]: {
    track: SITE_CHANGELOG_TRACKS.DOTNET,
    path: SITE_CHANGELOG_DOTNET_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.DOTNET }),
    docs: docs('sdk'),
    install: `${docs('sdk')}${SITE_CHANGELOG_DOTNET_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.DOTNET],
    label: () => m['site.changelog.trackDotnet'](),
    title: () => m['homepage.pages.changelogDotnetTitle'](),
    lead: () => m['site.changelog.dotnetLead'](),
    rest: (published) =>
      registryRest(
        SITE_CHANGELOG_NUGET,
        published,
        DOCS_INDEX.languages.dotnet.package,
        DOCS_INDEX.languages.dotnet.version,
      ),
    description: (published) =>
      m['site.changelog.dotnetDescription']({
        subject: DOCS_INDEX.languages.dotnet.package,
        product: PRODUCT_NAME,
        status: registryStatus(SITE_CHANGELOG_NUGET, published, DOCS_INDEX.languages.dotnet.version),
      }),
    status: (published) => registryChip(SITE_CHANGELOG_NUGET, published),
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackDotnet'](),
      }),
    subject: DOCS_INDEX.languages.dotnet.package,
    version: DOCS_INDEX.languages.dotnet.version,
    releases: SITE_CHANGELOG_DOTNET,
  },
  [SITE_CHANGELOG_TRACKS.RUST]: {
    track: SITE_CHANGELOG_TRACKS.RUST,
    path: SITE_CHANGELOG_RUST_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.RUST }),
    docs: docs('sdk'),
    install: `${docs('sdk')}${SITE_CHANGELOG_RUST_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.RUST],
    label: () => m['site.changelog.trackRust'](),
    title: () => m['homepage.pages.changelogRustTitle'](),
    lead: () => m['site.changelog.rustLead'](),
    rest: (published) =>
      registryRest(
        SITE_CHANGELOG_CRATES,
        published,
        DOCS_INDEX.languages.rust.package,
        DOCS_INDEX.languages.rust.version,
      ),
    description: (published) =>
      m['site.changelog.rustDescription']({
        subject: DOCS_INDEX.languages.rust.package,
        product: PRODUCT_NAME,
        status: registryStatus(SITE_CHANGELOG_CRATES, published, DOCS_INDEX.languages.rust.version),
      }),
    status: (published) => registryChip(SITE_CHANGELOG_CRATES, published),
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackRust'](),
      }),
    subject: DOCS_INDEX.languages.rust.package,
    version: DOCS_INDEX.languages.rust.version,
    releases: SITE_CHANGELOG_RUST,
  },
  [SITE_CHANGELOG_TRACKS.CLI]: {
    track: SITE_CHANGELOG_TRACKS.CLI,
    path: SITE_CHANGELOG_CLI_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.CLI }),
    docs: docs('cli'),
    install: `${docs('cli')}${SITE_CHANGELOG_INSTALL_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.CLI],
    label: () => m['site.changelog.trackCli'](),
    title: () => m['homepage.pages.changelogCliTitle'](),
    lead: () => m['site.changelog.cliLead'](),
    rest: (published) => versionRest(published, DOCS_INDEX.cli.bin, DOCS_INDEX.cli.version),
    description: (published) =>
      m['site.changelog.cliDescription']({
        subject: DOCS_INDEX.cli.bin,
        product: PRODUCT_NAME,
        status: npmStatus(published, DOCS_INDEX.cli.version),
      }),
    status: npmChip,
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackCli'](),
      }),
    subject: DOCS_INDEX.cli.bin,
    version: DOCS_INDEX.cli.version,
    releases: SITE_CHANGELOG_CLI,
  },
  [SITE_CHANGELOG_TRACKS.SERVER]: {
    track: SITE_CHANGELOG_TRACKS.SERVER,
    path: SITE_CHANGELOG_SERVER_PATH,
    feed: fillPath(APP_PATHS.CHANGELOG_TRACK_FEED, { track: SITE_CHANGELOG_TRACKS.SERVER }),
    docs: docs('self-hosting'),
    install: `${docs('self-hosting')}${SITE_CHANGELOG_INSTALL_HASH}`,
    icon: SITE_CHANGELOG_TRACK_ICONS[SITE_CHANGELOG_TRACKS.SERVER],
    label: () => m['site.changelog.trackServer'](),
    title: () => m['homepage.pages.changelogServerTitle'](),
    lead: () => m['site.changelog.serverLead'](),
    rest: (published) => versionRest(published, PRODUCT_SERVER_PACKAGE, PRODUCT_SERVER_VERSION),
    description: (published) =>
      m['site.changelog.serverDescription']({
        subject: PRODUCT_SERVER_PACKAGE,
        product: PRODUCT_NAME,
        status: npmStatus(published, PRODUCT_SERVER_VERSION),
      }),
    status: npmChip,
    feedTitle: () =>
      m['site.changelog.feedTrackTitle']({
        product: PRODUCT_NAME,
        track: m['site.changelog.trackServer'](),
      }),
    subject: PRODUCT_SERVER_PACKAGE,
    version: PRODUCT_SERVER_VERSION,
    releases: SITE_CHANGELOG_SERVER,
  },
}

export const SITE_CHANGELOG_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}

export const SITE_CHANGELOG_DAY_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
}

export const SITE_CHANGELOG_SHORT_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
}

export const SITE_CHANGELOG_PROBLEMS: SiteChangelogProblems = {
  empty: 'the track has no release',
  anchors: 'two releases share an anchor',
  newest: (version) =>
    `the newest release is not ${version}, the version in the code. Add its entry`,
  day: (anchor) => `${anchor}: the date is not a day written YYYY-MM-DD`,
  published: (anchor) => `${anchor}: published is not a day written YYYY-MM-DD`,
  unpublished: (anchor) => `${anchor}: an older version has no published day, and only the newest may wait for npm`,
  early: (anchor) => `${anchor}: published comes before the day the version was built`,
  version: (anchor) => `${anchor}: a version belongs on every SDK and CLI release and on no other`,
  order: (anchor) => `${anchor}: the list is not newest first`,
  climb: (anchor) => `${anchor}: the versions do not climb`,
  changes: (anchor) => `${anchor}: the release has no change`,
  title: (anchor) => `${anchor}: the release has no title`,
  area: (anchor) => `${anchor}: a platform change has no area`,
  emDash: (anchor) => `${anchor}: an em dash in the copy (rule 4)`,
  target: (target) => `${target} is neither a page of the site nor an https address`,
  label: (target) => `${target} has no page title to show, so give the change a more label`,
}

export const SITE_CHANGELOG_RELEASE_CLASS: string =
  'bg-border grid gap-px lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]'

export const SITE_CHANGELOG_META_CELL_CLASS: string =
  'bg-background z-10 px-6 py-3 max-lg:sticky max-lg:top-14 max-lg:shadow-[0_1px_0_0_var(--border)] sm:px-10 lg:py-12 lg:pl-16 lg:pr-6'

export const SITE_CHANGELOG_META_STACK_CLASS: string =
  'flex flex-wrap items-center gap-x-3 gap-y-1.5 lg:sticky lg:top-20 lg:block'

export const SITE_CHANGELOG_HEADING_ROW_CLASS: string = 'flex items-center gap-1.5'

export const SITE_CHANGELOG_HEADING_CLASS: string =
  'text-foreground font-mono text-[15px] font-medium leading-6 tabular-nums'

export const SITE_CHANGELOG_ANCHOR_CLASS: string =
  'underline-offset-4 outline-none hover:underline focus-visible:underline'

export const SITE_CHANGELOG_SECOND_CLASS: string =
  'text-muted-foreground font-mono text-[13px] leading-5 tabular-nums lg:mt-1'

export const SITE_CHANGELOG_CHIPS_CLASS: string = 'flex flex-wrap items-center gap-2 lg:mt-4'

export const SITE_CHANGELOG_GET_CLASS: string = 'lg:mt-4'

export const SITE_CHANGELOG_BODY_CELL_CLASS: string =
  'bg-background px-6 pb-9 pt-6 sm:px-10 lg:px-10 lg:py-12'

export const SITE_CHANGELOG_TITLE_CLASS: string =
  'text-foreground text-balance text-[19px] font-medium leading-7 tracking-[-0.02em] lg:text-[22px]'

export const SITE_CHANGELOG_SUMMARY_CLASS: string =
  'text-muted-foreground mt-2 max-w-[62ch] text-pretty text-[15px] leading-6'

export const SITE_CHANGELOG_GROUPS_CLASS: string = 'mt-6 grid gap-6'

export const SITE_CHANGELOG_GROUP_HEAD_CLASS: string =
  'text-foreground flex items-center gap-2 text-[13px] font-medium leading-5'

export const SITE_CHANGELOG_COUNT_CLASS: string = 'text-muted-foreground font-normal tabular-nums'

export const SITE_CHANGELOG_LINES_CLASS: string = 'mt-3 grid max-w-[68ch] gap-3.5 border-l pl-4'

export const SITE_CHANGELOG_LEAD_CLASS: string = 'text-foreground text-[15px] font-medium leading-6'

export const SITE_CHANGELOG_LINE_CLASS: string = 'text-muted-foreground text-[15px] leading-6'

export const SITE_CHANGELOG_MORE_CLASS: string = 'mt-1'

export const SITE_CHANGELOG_MARK_CLASS: string = 'size-2 shrink-0 rounded-[1px]'

export const SITE_CHANGELOG_STATUS_CLASS: string = 'gap-1.5'

export const SITE_CHANGELOG_OFF_MARK_CLASS: string = 'bg-gray-a8'

export const SITE_CHANGELOG_ON_MARK_CLASS: string = 'bg-success-text'

export const SITE_CHANGELOG_TOOLBAR_CLASS: string =
  'bg-background flex min-h-14 flex-wrap items-center justify-between gap-3 py-3'

export const SITE_CHANGELOG_TOOLS_CLASS: string = 'flex min-w-0 flex-wrap items-center gap-2'

export const SITE_CHANGELOG_SUMMARY_LINE_CLASS: string =
  'text-muted-foreground text-sm tabular-nums'

export const SITE_CHANGELOG_END_CLASS: string =
  'bg-background flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-8'

export const SITE_CHANGELOG_END_LINKS_CLASS: string = 'flex flex-wrap gap-x-6 gap-y-2'

export const SITE_CHANGELOG_EMPTY_CLASS: string = 'py-12'

export const SITE_CHANGELOG_PLATE_CLASS: string = 'justify-self-start lg:justify-self-end'

export const SITE_CHANGELOG_PLATE_FIELD_CLASS: string = 'p-6 sm:p-9'

export const SITE_CHANGELOG_PLATE_GLYPHS_CLASS: string = 'text-tone h-24 lg:h-28'

export const SITE_CHANGELOG_PLATE_FOOT_CLASS: string =
  'bg-card text-foreground flex items-center gap-2 border-t-2 border-tone-edge px-4 py-2.5 font-mono text-xs'

export const SITE_CHANGELOG_PULSE_CLASS: string = 'flex h-24 items-end gap-6 lg:h-28'

export const SITE_CHANGELOG_PULSE_COLUMN_CLASS: string =
  'block w-2.5 bg-[repeating-linear-gradient(to_top,currentColor_0_10px,transparent_10px_14px)] outline-none transition-hover hover:opacity-70 focus-visible:opacity-70'

export const SITE_CHANGELOG_PULSE_NEWEST_CLASS: string = 'text-tone'

export const SITE_CHANGELOG_PULSE_OLDER_CLASS: string = 'text-gray-a8'

export const SITE_CHANGELOG_PULSE_FOOT_MARK_CLASS: string = 'bg-tone'

export const SITE_CHANGELOG_PULSE_PITCH: number = 14

export const SITE_CHANGELOG_PULSE_GAP: number = 4

export const SITE_CHANGELOG_TAB_SHORT_CLASS: string = 'sm:hidden'

export const SITE_CHANGELOG_TAB_LONG_CLASS: string = 'max-sm:hidden'
