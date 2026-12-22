import type { HomepageHostingHost } from '@/types/interfaces/homepage'

export const HOMEPAGE_HOST_HETZNER: HomepageHostingHost = { id: 'hetzner', name: 'Hetzner' }

export const HOMEPAGE_HOST_DIGITALOCEAN: HomepageHostingHost = {
  id: 'digitalocean',
  name: 'DigitalOcean',
}

export const HOMEPAGE_HOST_FLY: HomepageHostingHost = { id: 'fly', name: 'Fly.io' }

export const HOMEPAGE_INSTALL_HOSTS: HomepageHostingHost[] = [
  HOMEPAGE_HOST_HETZNER,
  HOMEPAGE_HOST_DIGITALOCEAN,
  HOMEPAGE_HOST_FLY,
]
