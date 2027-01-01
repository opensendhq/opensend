import type { EmlViewerBackProps } from '@/types/interfaces/site-tool-eml-viewer'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { ArrowLeft } from '@phosphor-icons/react'

export function EmlViewerBack({ onBack }: EmlViewerBackProps) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={onBack}>
      <ArrowLeft className="size-4" />
      {m['site.tools.emlViewer.back']()}
    </Button>
  )
}
