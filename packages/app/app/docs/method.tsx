import { DocsMethodDetail } from '@/components/docs/docs-method-detail'
import { DocsMissing } from '@/components/docs/docs-missing'
import { docsMethodLine, docsMethodTitle } from '@/constants/docs-faces'
import { docsFaceOf, docsFaceResourceOf, docsMeta } from '@/lib/docs'
import { docsFaceMethodOf, docsMethodLoaded } from '@/lib/docs-methods'
import { m } from '@repo/messages/paraglide/messages'
import { type MetaArgs, useLocation, useParams } from 'react-router'

export const meta = ({ params, location }: MetaArgs) => {
  const face = docsFaceOf(location.pathname)
  const listed = docsFaceMethodOf(face, params.resource, params.method)
  if (!listed) return docsMeta(m['docs.missing.title'](), m['docs.missing.lede'](), location.pathname)
  const method = docsMethodLoaded(params.resource, params.method)
  return docsMeta(
    docsMethodTitle(face, listed.title),
    method
      ? docsMethodLine(face, method)
      : (docsFaceResourceOf(face, params.resource)?.summary ?? listed.title),
    location.pathname,
  )
}

export default function DocsMethodRoute() {
  const { resource, method: call } = useParams()
  const { pathname } = useLocation()
  const face = docsFaceOf(pathname)

  return resource && call && docsFaceMethodOf(face, resource, call) ? (
    <DocsMethodDetail face={face} resource={resource} call={call} />
  ) : (
    <DocsMissing />
  )
}
