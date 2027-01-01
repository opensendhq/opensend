import type { SiteToolCodeProps } from '@/types/interfaces/site-tool-wide'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'

export function SiteToolCode({ name, code, language }: SiteToolCodeProps) {
  return (
    <CodeFigure
      plain={!language}
      code={code}
      language={language}
      caption={name}
      actions={<CopyButton value={code} reveal={false} />}
    />
  )
}
