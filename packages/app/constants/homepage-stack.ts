import { HomepageMarkPlatform } from '@/components/homepage/homepage-mark-platform'
import { HOMEPAGE_INSTALL_HOSTS } from '@/constants/homepage-hosts'
import type { HomepageStackPart } from '@/types/interfaces/homepage'
import { APP_NAME } from '@repo/api/constants/app-config'

export const HOMEPAGE_STACK_PARTS: HomepageStackPart[] = [
  { id: 'bun', name: () => 'Bun', mark: 'bun' },
  { id: 'hono', name: () => 'Hono', mark: 'hono' },
  { id: 'react-router', name: () => 'React Router', mark: 'react-router' },
  { id: 'sqlite', name: () => 'SQLite', mark: 'sqlite' },
  { id: 'better-auth', name: () => 'Better Auth', mark: 'better-auth' },
  { id: 'cloudflare-workers', name: () => 'Cloudflare Workers', mark: 'cloudflare-workers' },
  { id: 'platform', name: () => APP_NAME, icon: HomepageMarkPlatform },
  ...HOMEPAGE_INSTALL_HOSTS.map((host) => ({ id: host.id, name: () => host.name, mark: host.id })),
]

export const HOMEPAGE_STACK_COPIES: number[] = [0, 1]

export const HOMEPAGE_STACK_LABEL_CLASS: string =
  'bg-background hover:bg-card focus-visible:bg-card flex flex-col justify-center px-6 py-5 text-[15px] leading-6 tracking-[-0.01em] no-underline outline-none transition-hover sm:px-10 lg:min-w-60 lg:pl-16 lg:pr-12'

export const HOMEPAGE_STACK_TRACK_CLASS: string =
  'flex w-max motion-safe:animate-marquee-x group-hover/stack:[animation-play-state:paused]'

export const HOMEPAGE_STACK_LIST_CLASS: string = 'flex shrink-0 items-center gap-9 pr-9'

export const HOMEPAGE_STACK_ITEM_CLASS: string =
  'text-muted-foreground flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[15px] font-medium'

export const HOMEPAGE_STACK_TILE_CLASS: string =
  'bg-card flex size-9 shrink-0 items-center justify-center rounded-lg border'
