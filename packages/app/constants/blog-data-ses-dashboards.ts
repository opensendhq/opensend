import type { BlogSesDashboard } from '@/types/interfaces/blog-data'
import { PRODUCT_NAME, PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'

export const BLOG_SES_DASHBOARDS_ON: string = '2027-01-01'

export const BLOG_SES_DASHBOARD_WEBHOOK: string = 'A public https address'

export const BLOG_SES_DASHBOARD_QUEUE: string = 'A queue it asks'

export const BLOG_SES_DASHBOARDS: BlogSesDashboard[] = [
  {
    name: 'Plunk',
    url: 'https://github.com/useplunk/plunk',
    stars: 5_696,
    licence: 'AGPL-3.0',
    needs: 'PostgreSQL, Redis, MinIO',
    sends: 'API, SMTP',
    broadcasts: true,
    receives: 'Yes',
    reads: BLOG_SES_DASHBOARD_WEBHOOK,
  },
  {
    name: 'useSend',
    url: 'https://github.com/usesend/useSend',
    stars: 4_927,
    licence: 'AGPL-3.0',
    needs: 'PostgreSQL, Redis, RustFS',
    sends: 'API, SMTP',
    broadcasts: true,
    receives: 'Not yet',
    reads: BLOG_SES_DASHBOARD_WEBHOOK,
  },
  {
    name: 'Sessy',
    url: 'https://github.com/marckohlbrugge/sessy',
    stars: 949,
    licence: "O'Saasy",
    needs: 'Nothing else',
    sends: 'No, it watches',
    broadcasts: false,
    receives: 'No',
    reads: BLOG_SES_DASHBOARD_WEBHOOK,
  },
  {
    name: 'Larasend',
    url: 'https://github.com/savvyagents/larasend',
    stars: 500,
    licence: 'MIT',
    needs: 'PostgreSQL, Redis',
    sends: 'API, Laravel',
    broadcasts: false,
    receives: 'Through Cloudflare',
    reads: BLOG_SES_DASHBOARD_WEBHOOK,
  },
  {
    name: 'Lewsnetter',
    url: 'https://github.com/bborn/lewsnetter',
    stars: 331,
    licence: 'MIT',
    needs: 'Nothing else',
    sends: 'Campaigns',
    broadcasts: true,
    receives: 'No',
    reads: BLOG_SES_DASHBOARD_WEBHOOK,
  },
  {
    name: 'MillionSend',
    url: 'https://github.com/MillionSend/millionsend',
    stars: 326,
    licence: 'AGPL-3.0',
    needs: 'PostgreSQL',
    sends: 'API, SMTP',
    broadcasts: true,
    receives: 'In beta',
    reads: BLOG_SES_DASHBOARD_QUEUE,
  },
  {
    name: 'SesDashboard',
    url: 'https://github.com/Nikeev/sesdashboard',
    stars: 107,
    licence: 'MIT',
    needs: 'MySQL',
    sends: 'No, it watches',
    broadcasts: false,
    receives: 'No',
    reads: BLOG_SES_DASHBOARD_WEBHOOK,
  },
  {
    name: PRODUCT_NAME,
    url: PRODUCT_REPOSITORY_URL,
    stars: 63,
    licence: 'MIT',
    needs: 'Nothing else',
    sends: 'API, SMTP',
    broadcasts: true,
    receives: 'Yes',
    reads: BLOG_SES_DASHBOARD_QUEUE,
  },
]
