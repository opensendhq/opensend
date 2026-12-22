import { DocsMissing } from '@/components/docs/docs-missing'
import { DocsResourcePage } from '@/components/docs/docs-resource-page'
import { docsResourceLine, docsResourceTitle } from '@/constants/docs-faces'
import { docsFaceOf, docsFaceResourceOf, docsMeta } from '@/lib/docs'
import { docsMethodsOf } from '@/lib/docs-methods'
import { m } from '@repo/messages/paraglide/messages'
import { type MetaArgs, useLocation, useParams } from 'react-router'

export const meta = ({ params, location }: MetaArgs) => {
  const face = docsFaceOf(location.pathname)
  const resource = docsFaceResourceOf(face, params.resource)
  return docsMeta(
    resource ? docsResourceTitle(face, resource.title) : m['docs.missing.title'](),
    resource ? docsResourceLine(face, resource) : m['docs.missing.lede'](),
    location.pathname,
  )
}

export default function DocsResourceRoute() {
  const { resource: id } = useParams()
  const { pathname } = useLocation()
  const face = docsFaceOf(pathname)
  const resource = docsFaceResourceOf(face, id)

  return resource ? (
    <DocsResourcePage resource={resource} methods={docsMethodsOf(resource.id)} face={face} />
  ) : (
    <DocsMissing />
  )
}
