import { TemplatesIndexPage } from '@/components/templates/templates-index-page'
import { templatesIndexMeta } from '@/lib/templates-meta'

export const meta = () => templatesIndexMeta()

export default function TemplatesIndexRoute() {
  return <TemplatesIndexPage />
}
