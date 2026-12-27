import { DOCS_JSON, docsSamplesOf } from '@/constants/docs'
import type { SiteSamplesProps } from '@/types/interfaces/site'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeSamples } from '@repo/ui/components/code-samples'
import { CopyButton } from '@repo/ui/components/copy-button'
import { cn } from '@repo/ui/lib/utils'

export function SiteSamplesView({ sample, answer = true, className }: SiteSamplesProps) {
  return (
    <div className={cn('grid min-w-0 gap-4', className)}>
      <CodeSamples samples={docsSamplesOf(sample)} />
      {answer ? (
        <CodeFigure
          code={sample.example.response}
          language={DOCS_JSON}
          caption={m['docs.method.answer']()}
          className="shadow-raised"
          actions={<CopyButton value={sample.example.response} label={m['docs.blocks.copy']()} />}
        />
      ) : null}
    </div>
  )
}
