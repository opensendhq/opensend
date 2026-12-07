import { ADMIN_ROBOTS } from '@/constants/admin-worker'
import { productTitle } from '@repo/api/constants/product-config'
import type { MetaDescriptor } from 'react-router'

export const adminMeta = (title: string): MetaDescriptor[] => [
  { title: productTitle(title) },
  { name: 'robots', content: ADMIN_ROBOTS },
]
