import { DOCS_SERVICE_ASIDE, DOCS_SERVICE_BRANDS } from '@/constants/docs-services'
import { SITE_SENDING_WAYS } from '@/constants/site-sending'
import type { DocsService } from '@/types/interfaces/docs-services'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { ProductMark } from '@repo/ui/components/product-mark'

export const docsServiceOf = (text: string): DocsService | null => {
  const [name = text] = text.split(DOCS_SERVICE_ASIDE)
  if (name === PRODUCT_NAME) return { icon: ProductMark }

  const way = SITE_SENDING_WAYS.find((entry) => entry.name() === name || entry.title() === name)
  if (way) return { icon: way.icon }

  const brand = DOCS_SERVICE_BRANDS[name]
  return brand ? { brand } : null
}

export const docsNamesServices = (labels: string[]): boolean =>
  labels.some((label) => docsServiceOf(label) !== null)
