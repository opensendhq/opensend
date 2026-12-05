import type { HomepageHostingHost } from '@/types/interfaces/homepage'

export const HOMEPAGE_INSTALL_HOSTS: HomepageHostingHost[] = [
  { id: 'hetzner', name: 'Hetzner' },
  { id: 'digitalocean', name: 'DigitalOcean' },
  { id: 'fly', name: 'Fly.io' },
]

export const HOMEPAGE_WORKS_ON_CELL_CLASS: string =
  'bg-background text-foreground hover:bg-card focus-visible:bg-card col-span-2 flex items-center justify-center gap-2.5 px-4 py-6 text-[17px] font-medium tracking-[-0.01em] no-underline outline-none transition-hover lg:col-span-1'

export const HOMEPAGE_WORKS_ON_HOSTS_CLASS: string =
  'text-muted-foreground hover:text-foreground focus-visible:text-foreground flex flex-wrap items-center gap-x-4 gap-y-3 px-6 py-5 no-underline outline-none transition-hover sm:px-10 lg:px-16'

export const HOMEPAGE_WORKS_ON_CHIP_CLASS: string =
  'bg-background text-foreground inline-flex h-8 items-center gap-2 rounded-md border px-2.5 text-[13px] font-medium'
