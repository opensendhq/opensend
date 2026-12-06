import { DOCS_CODE_CLASS, DOCS_META_ROW_CLASS, DOCS_SAME_LINK_CLASS } from '@/constants/docs'
import {
  DOCS_FACE_OPTIONS,
  docsFaceLine,
  docsFaceMethodPath,
  docsOtherFaces,
} from '@/constants/docs-faces'
import type { DocsSameMethodProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'
import { PageLink } from '@repo/ui/components/page-link'
import { cn } from '@repo/ui/lib/utils'

export function DocsSameMethod({ method, face, resource, className }: DocsSameMethodProps) {
  const faces = docsOtherFaces(face, [method])
  if (faces.length === 0) return null

  return (
    <div className={cn(DOCS_META_ROW_CLASS, 'gap-x-4', className)}>
      <span>{m['docs.method.same']()}</span>
      {faces.map((entry) => (
        <PageLink
          key={entry}
          to={docsFaceMethodPath(entry, resource, method.call)}
          className={DOCS_SAME_LINK_CLASS}
        >
          <span className="shrink-0">{DOCS_FACE_OPTIONS[entry].label()}</span>
          <code className={cn(DOCS_CODE_CLASS, 'truncate')}>{docsFaceLine(entry, method)}</code>
        </PageLink>
      ))}
    </div>
  )
}
