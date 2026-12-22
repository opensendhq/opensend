import { DOCS_FACES } from '@/constants/docs'
import { DOCS_FACE_COPY_LABELS, DOCS_FACE_MARKS, docsFaceName } from '@/constants/docs-faces'
import { docsFacePieces } from '@/lib/docs'
import { docsKeyed } from '@/lib/docs-blocks'
import type { DocsEndpointProps } from '@/types/interfaces/docs'
import { CopyButton } from '@repo/ui/components/copy-button'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { MethodTag } from '@repo/ui/components/method-tag'

export function DocsEndpoint({ method, face = DOCS_FACES.REST, action }: DocsEndpointProps) {
  const mark = DOCS_FACE_MARKS[face]

  return (
    <div className="bg-card flex min-h-11 min-w-0 items-center gap-3 rounded-xl border py-1.5 pr-1.5 pl-3.5 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
      {mark ? (
        <LanguageMark language={mark} className="size-4" />
      ) : (
        <MethodTag method={method.verb} size="bar" decorative={false} />
      )}
      <code className="min-w-0 flex-1 truncate font-mono text-[13px]">
        {docsKeyed(docsFacePieces(face, method), (piece) => piece.text).map(({ key, item }) => (
          <span key={key} className={item.quiet ? 'text-muted-foreground' : 'text-foreground'}>
            {item.text}
          </span>
        ))}
      </code>
      <CopyButton
        value={docsFaceName(face, method)}
        label={DOCS_FACE_COPY_LABELS[face]()}
        reveal={false}
      />
      {action}
    </div>
  )
}
