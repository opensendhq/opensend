import { DOCS_JSON, docsSamplesOf } from '@/constants/docs'
import { docsMethodNamed } from '@/constants/docs-examples'
import type { SiteSamplesProps } from '@/types/interfaces/site'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeSamples } from '@repo/ui/components/code-samples'
import { CopyButton } from '@repo/ui/components/copy-button'
import { cn } from '@repo/ui/lib/utils'

export function SiteSamplesView({ method, answer = true, className }: SiteSamplesProps) {
  const found = docsMethodNamed(method)

  if (!found) return null

  return (
    <div className={cn('grid min-w-0 gap-4', className)}>
      <CodeSamples samples={docsSamplesOf(found)} />
      {answer ? (
        <CodeFigure
          code={found.example.response}
          language={DOCS_JSON}
          caption={m['docs.method.answer']()}
          className="shadow-raised"
          actions={<CopyButton value={found.example.response} label={m['docs.blocks.copy']()} />}
        />
      ) : null}
    </div>
  )
}
