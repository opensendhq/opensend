import type { EmlViewerOpenedProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EnvelopeSimple, X } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { formatBytes } from '@repo/ui/lib/files'

export function EmlViewerOpened({ opened, onRemove }: EmlViewerOpenedProps) {
  const { name, bytes } = opened

  return (
    <div className="rounded-surface flex items-center gap-3 border py-2.5 pr-2 pl-4">
      <EnvelopeSimple className="text-muted-foreground size-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p title={name} className="text-foreground truncate text-sm leading-5">
          {name}
        </p>
        <p className="text-muted-foreground text-[13px] leading-5">{formatBytes(bytes.length)}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={m['site.tools.emlViewer.close']({ name })}
        onClick={onRemove}
      >
        <X className="size-4" />
      </Button>
    </div>
  )
}
