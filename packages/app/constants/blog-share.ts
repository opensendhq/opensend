import type { BlogShareNetwork } from '@/types/interfaces/blog'
import { SOCIAL_SHARE_PATHS } from '@repo/api/constants/vendor-paths'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { COMPANY_ICONS } from '@repo/ui/constants/company-icons'

export const BLOG_SHARE_NETWORKS: BlogShareNetwork[] = [
  {
    id: 'x',
    name: 'X',
    icon: BRAND_ICONS.X,
    address: `https://x.com${SOCIAL_SHARE_PATHS.X}`,
    query: ({ title, url }) => ({ text: title, url }),
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: BRAND_ICONS.LINKEDIN,
    address: `https://www.linkedin.com${SOCIAL_SHARE_PATHS.LINKEDIN}`,
    query: ({ url }) => ({ url }),
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: COMPANY_ICONS.FACEBOOK,
    address: `https://www.facebook.com${SOCIAL_SHARE_PATHS.FACEBOOK}`,
    query: ({ url }) => ({ u: url }),
  },
  {
    id: 'reddit',
    name: 'Reddit',
    icon: COMPANY_ICONS.REDDIT,
    address: `https://www.reddit.com${SOCIAL_SHARE_PATHS.REDDIT}`,
    query: ({ title, url }) => ({ url, title }),
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: COMPANY_ICONS.WHATSAPP,
    address: `https://wa.me${SOCIAL_SHARE_PATHS.WHATSAPP}`,
    query: ({ title, url }) => ({ text: `${title} ${url}` }),
  },
  {
    id: 'hacker-news',
    name: 'Hacker News',
    icon: COMPANY_ICONS.HACKER_NEWS,
    address: `https://news.ycombinator.com${SOCIAL_SHARE_PATHS.HACKER_NEWS}`,
    query: ({ title, url }) => ({ u: url, t: title }),
  },
]
