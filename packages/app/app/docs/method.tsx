import { DocsMethodPage } from '@/components/docs/docs-method-page'
import { DocsMissing } from '@/components/docs/docs-missing'
import { docsMethodLine, docsMethodTitle } from '@/constants/docs-faces'
import { docsFaceOf, docsMeta } from '@/lib/docs'
import { docsFaceMethodOf } from '@/lib/docs-methods'
import { m } from '@repo/messages/paraglide/messages'
import { type MetaArgs, useLocation, useParams } from 'react-router'

export const meta = ({ params, location }: MetaArgs) => {
  const face = docsFaceOf(location.pathname)
  const method = docsFaceMethodOf(face, params.resource, params.method)
  return docsMeta(
    method ? docsMethodTitle(face, method.title) : m['docs.missing.title'](),
    method ? docsMethodLine(face, method) : m['docs.missing.lede'](),
    location.pathname,
  )
}

export default function DocsMethodRoute() {
  const { resource, method: call } = useParams()
  const { pathname } = useLocation()
  const face = docsFaceOf(pathname)
  const method = docsFaceMethodOf(face, resource, call)

  return method && resource ? (
    <DocsMethodPage key={`${face}:${method.name}`} method={method} face={face} resource={resource} />
  ) : (
    <DocsMissing />
  )
}
