import { SiteNotFound } from '@/components/site/site-not-found'
import { TemplateDetail } from '@/components/templates/template-detail'
import { siteTemplateOf } from '@/lib/templates'
import { useParams } from 'react-router'

export function TemplatePage() {
  const { template: id } = useParams()
  const template = siteTemplateOf(id)

  return template ? <TemplateDetail template={template} /> : <SiteNotFound />
}
