import { TemplatesIndexPage } from '@/components/templates/templates-index-page'
import { siteTemplateCategoryOf } from '@/lib/templates'
import { templatesCategoryMeta } from '@/lib/templates-meta'
import type { MetaArgs } from 'react-router'
import { useParams } from 'react-router'

export const meta = ({ params }: MetaArgs) =>
  templatesCategoryMeta(siteTemplateCategoryOf(params.category))

export default function TemplatesCategoryRoute() {
  const { category = '' } = useParams()

  return <TemplatesIndexPage category={category} />
}
