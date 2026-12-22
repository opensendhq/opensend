import type { SiteSnippetProps } from '@/types/interfaces/site'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'
import { cn } from '@repo/ui/lib/utils'

export function SiteSnippet({ code, language, caption, copyLabel, className }: SiteSnippetProps) {
  return (
    <CodeFigure
      code={code}
      language={language}
      caption={caption}
      className={cn('shadow-raised grid min-w-0 grid-cols-1', className)}
      actions={<CopyButton value={code} label={copyLabel} reveal={false} />}
    />
  )
}
