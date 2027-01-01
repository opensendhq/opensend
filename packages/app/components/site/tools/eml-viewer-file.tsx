import {
  EML_VIEWER_FILE_CLASS,
  EML_VIEWER_RISK_CLASSES,
  EML_VIEWER_RISK_TEXTS,
  EML_VIEWER_SAVE_TYPE,
} from '@/constants/site-tool-eml-viewer'
import type { EmlViewerFileProps } from '@/types/interfaces/site-tool-eml-viewer'
import { DownloadSimple, EnvelopeOpen } from '@phosphor-icons/react'
import { FileTypeIcon } from '@repo/ui/components/file-type-icon'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { saveFile } from '@repo/ui/lib/save-file'
import { formatBytes } from '@repo/ui/lib/files'
import { emlEnding } from '@/lib/eml-files'
import { cn } from '@repo/ui/lib/utils'

export function EmlViewerFile({ file, onOpen }: EmlViewerFileProps) {
  const { name, type, bytes, isMessage, isShown, risks } = file

  return (
    <li className={EML_VIEWER_FILE_CLASS}>
      <span className="flex h-5 items-center">
        <FileTypeIcon filename={name} />
      </span>
      <div className="min-w-0">
        <p className="text-foreground text-sm leading-5 font-medium [overflow-wrap:anywhere]">
          {name}
        </p>
        <p className="text-muted-foreground text-[13px] leading-5 [overflow-wrap:anywhere]">
          {[type, formatBytes(bytes.length), isShown ? m['site.tools.emlViewer.files.shown']() : '']
            .filter(Boolean)
            .join(', ')}
        </p>
        {risks.map((risk) => (
          <p key={risk} className={cn('mt-1 text-[13px] leading-5', EML_VIEWER_RISK_CLASSES[risk])}>
            {EML_VIEWER_RISK_TEXTS[risk](emlEnding(name))}
          </p>
        ))}
      </div>
      <div className="col-start-2 flex flex-wrap items-start gap-2 sm:col-start-3">
        {isMessage ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={m['site.tools.emlViewer.files.openName']({ name })}
            onClick={() => onOpen(file)}
          >
            <EnvelopeOpen className="size-4" />
            {m['site.tools.emlViewer.files.open']()}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={m['site.tools.emlViewer.files.saveName']({ name })}
          onClick={() => saveFile(new Blob([bytes], { type: EML_VIEWER_SAVE_TYPE }), name)}
        >
          <DownloadSimple className="size-4" />
          {m['site.tools.emlViewer.files.save']()}
        </Button>
      </div>
    </li>
  )
}
