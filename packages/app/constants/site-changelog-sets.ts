import type {
  SiteChangelogAreas,
  SiteChangelogFilters,
  SiteChangelogKinds,
  SiteChangelogTracks,
} from '@/types/interfaces/site-changelog'
import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import type { SiteChangelogTrack } from '@/types/types/site-changelog'
import type { Icon } from '@phosphor-icons/react'
import { HardDrives, TerminalWindow } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { LANGUAGE_ICONS } from '@repo/ui/constants/language-icons'

export const SITE_CHANGELOG_TRACKS: SiteChangelogTracks = {
  PLATFORM: 'platform',
  SDK: 'sdk',
  CLI: 'cli',
  PYTHON: 'python',
  RUBY: 'ruby',
  GO: 'go',
  PHP: 'php',
  LARAVEL: 'laravel',
  JAVA: 'java',
  DOTNET: 'dotnet',
  RUST: 'rust',
  SERVER: 'server',
}

export const SITE_CHANGELOG_TRACK_ICONS: Record<SiteChangelogTrack, Icon> = {
  [SITE_CHANGELOG_TRACKS.PLATFORM]: BRAND_ICONS.PRODUCT,
  [SITE_CHANGELOG_TRACKS.SDK]: LANGUAGE_ICONS.TYPESCRIPT,
  [SITE_CHANGELOG_TRACKS.PYTHON]: LANGUAGE_ICONS.PYTHON,
  [SITE_CHANGELOG_TRACKS.RUBY]: LANGUAGE_ICONS.RUBY,
  [SITE_CHANGELOG_TRACKS.GO]: LANGUAGE_ICONS.GO,
  [SITE_CHANGELOG_TRACKS.PHP]: LANGUAGE_ICONS.PHP,
  [SITE_CHANGELOG_TRACKS.LARAVEL]: LANGUAGE_ICONS.LARAVEL,
  [SITE_CHANGELOG_TRACKS.JAVA]: LANGUAGE_ICONS.JAVA,
  [SITE_CHANGELOG_TRACKS.DOTNET]: LANGUAGE_ICONS.DOTNET,
  [SITE_CHANGELOG_TRACKS.RUST]: LANGUAGE_ICONS.RUST,
  [SITE_CHANGELOG_TRACKS.CLI]: TerminalWindow,
  [SITE_CHANGELOG_TRACKS.SERVER]: HardDrives,
}

export const SITE_CHANGELOG_KINDS: SiteChangelogKinds = {
  BREAKING: 'breaking',
  NEW: 'new',
  IMPROVED: 'improved',
  FIXED: 'fixed',
}

export const SITE_CHANGELOG_AREAS: SiteChangelogAreas = {
  EMAILS: 'emails',
  TEMPLATES: 'templates',
  BROADCASTS: 'broadcasts',
  AUDIENCES: 'audiences',
  AUTOMATIONS: 'automations',
  AGENTS: 'agents',
  DEVELOPERS: 'developers',
  OPERATIONS: 'operations',
  HOSTING: 'hosting',
  SITE: 'site',
}

export const SITE_CHANGELOG_FILTERS: SiteChangelogFilters = {
  ...SITE_CHANGELOG_AREAS,
  ALL: 'all',
}

export const SITE_CHANGELOG_SECONDS_PER_MINUTE: number = 60

export const SITE_CHANGELOG_SDK_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.SDK,
})

export const SITE_CHANGELOG_CLI_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.CLI,
})

export const SITE_CHANGELOG_PYTHON_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.PYTHON,
})

export const SITE_CHANGELOG_RUBY_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.RUBY,
})

export const SITE_CHANGELOG_GO_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.GO,
})

export const SITE_CHANGELOG_PHP_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.PHP,
})

export const SITE_CHANGELOG_LARAVEL_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.LARAVEL,
})

export const SITE_CHANGELOG_JAVA_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.JAVA,
})

export const SITE_CHANGELOG_DOTNET_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.DOTNET,
})

export const SITE_CHANGELOG_RUST_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.RUST,
})

export const SITE_CHANGELOG_SERVER_PATH: string = fillPath(APP_PATHS.CHANGELOG_TRACK, {
  track: SITE_CHANGELOG_TRACKS.SERVER,
})

export const SITE_CHANGELOG_UNPICTURED: string[] = []

export const SITE_CHANGELOG_TRACK_LINKS: HomepageSiteLink[] = [
  {
    id: 'changelog-sdk',
    title: () => m['homepage.pages.changelogSdkTitle'](),
    lede: () => m['homepage.pages.changelogSdkLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.sdk,
    to: SITE_CHANGELOG_SDK_PATH,
  },
  {
    id: 'changelog-cli',
    title: () => m['homepage.pages.changelogCliTitle'](),
    lede: () => m['homepage.pages.changelogCliLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.cli,
    to: SITE_CHANGELOG_CLI_PATH,
  },
  {
    id: 'changelog-python',
    title: () => m['homepage.pages.changelogPythonTitle'](),
    lede: () => m['homepage.pages.changelogPythonLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.python,
    to: SITE_CHANGELOG_PYTHON_PATH,
  },
  {
    id: 'changelog-ruby',
    title: () => m['homepage.pages.changelogRubyTitle'](),
    lede: () => m['homepage.pages.changelogRubyLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.ruby,
    to: SITE_CHANGELOG_RUBY_PATH,
  },
  {
    id: 'changelog-go',
    title: () => m['homepage.pages.changelogGoTitle'](),
    lede: () => m['homepage.pages.changelogGoLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.go,
    to: SITE_CHANGELOG_GO_PATH,
  },
  {
    id: 'changelog-php',
    title: () => m['homepage.pages.changelogPhpTitle'](),
    lede: () => m['homepage.pages.changelogPhpLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.php,
    to: SITE_CHANGELOG_PHP_PATH,
  },
  {
    id: 'changelog-laravel',
    title: () => m['homepage.pages.changelogLaravelTitle'](),
    lede: () => m['homepage.pages.changelogLaravelLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.laravel,
    to: SITE_CHANGELOG_LARAVEL_PATH,
  },
  {
    id: 'changelog-java',
    title: () => m['homepage.pages.changelogJavaTitle'](),
    lede: () => m['homepage.pages.changelogJavaLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.java,
    to: SITE_CHANGELOG_JAVA_PATH,
  },
  {
    id: 'changelog-dotnet',
    title: () => m['homepage.pages.changelogDotnetTitle'](),
    lede: () => m['homepage.pages.changelogDotnetLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.dotnet,
    to: SITE_CHANGELOG_DOTNET_PATH,
  },
  {
    id: 'changelog-rust',
    title: () => m['homepage.pages.changelogRustTitle'](),
    lede: () => m['homepage.pages.changelogRustLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.rust,
    to: SITE_CHANGELOG_RUST_PATH,
  },
  {
    id: 'changelog-server',
    title: () => m['homepage.pages.changelogServerTitle'](),
    lede: () => m['homepage.pages.changelogServerLede'](),
    icon: SITE_CHANGELOG_TRACK_ICONS.server,
    to: SITE_CHANGELOG_SERVER_PATH,
  },
]
