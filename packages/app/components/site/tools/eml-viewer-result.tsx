import type { EmlViewerResultProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EML_VIEWER_RESULT_BADGES } from '@/constants/site-tool-eml-viewer'
import { Badge } from '@repo/ui/components/badge'
import { emlResultText } from '@/lib/eml-viewer'

export function EmlViewerResult({ result }: EmlViewerResultProps) {
  const { method, result: word, notes } = result
  const text = emlResultText(result)

  return (
    <li className="grid grid-cols-1 items-start justify-items-start gap-x-4 gap-y-1.5 py-3 sm:grid-cols-[160px_minmax(0,1fr)]">
      <Badge variant={EML_VIEWER_RESULT_BADGES.get(word) ?? 'neutral'}>{`${method}=${word}`}</Badge>
      <div className="min-w-0">
        {text ? <p className="text-foreground text-sm leading-6">{text}</p> : null}
        {notes.length > 0 ? (
          <p className="text-muted-foreground text-[13px] leading-5 [overflow-wrap:anywhere]">
            {notes.join(', ')}
          </p>
        ) : null}
      </div>
    </li>
  )
}
