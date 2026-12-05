import { TemplatePage } from '@/components/templates/template-page'
import { siteTemplateOf } from '@/lib/templates'
import { templateMeta } from '@/lib/templates-meta'
import type { MetaArgs } from 'react-router'

export const meta = ({ params }: MetaArgs) => templateMeta(siteTemplateOf(params.template))

export default function TemplateRoute() {
  return <TemplatePage />
}
