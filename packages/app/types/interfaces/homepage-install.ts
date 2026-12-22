import type { HomepageInstallWayId } from '@/types/types/homepage-install'
import type { HomepageIcon } from '@/types/types/homepage'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import type { RefObject } from 'react'

export interface HomepageInstallWayIds {
  SERVER: 'server'
  COMPOSE: 'compose'
  HETZNER: 'hetzner'
  DIGITALOCEAN: 'digitalocean'
  COOLIFY: 'coolify'
  FLY: 'fly'
  PLATFORM: 'platform'
  BARE: 'bare'
}

export interface HomepageInstallFiles {
  COMPOSE: string
  COOLIFY: string
  INSTALLER: string
}

export interface HomepageInstallCommand {
  id: string
  caption: () => string
  code: string
}

export interface HomepageInstallRecipe {
  title: () => string
  line: () => string
  note?: () => string
  commands: HomepageInstallCommand[]
  file?: string
  guide: string
}

export interface HomepageInstallWay {
  id: HomepageInstallWayId
  icon: HomepageIcon
  name: () => string
  recipe?: HomepageInstallRecipe
}

export interface HomepageInstallProps {
  tone?: FeatureTone
  className?: string
}

export interface HomepageInstallMenuProps {
  button: RefObject<HTMLButtonElement | null>
  tone?: FeatureTone
}

export interface HomepageInstallRecipeProps {
  recipe: HomepageInstallRecipe
}
