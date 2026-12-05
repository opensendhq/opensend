import { productTitle } from '@repo/api/constants/product-config'
import type { MetaDescriptor } from 'react-router'

export const dashboardMeta = (title: string): MetaDescriptor[] => [
  { title: productTitle(title) },
  { name: 'robots', content: 'noindex, nofollow' },
]
