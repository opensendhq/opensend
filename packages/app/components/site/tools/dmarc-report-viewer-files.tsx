import { SITE_TOOL_DMARC_FILES_CLASS } from '@/constants/site-tool-dmarc-report-viewer'
import { dmarcFileLine } from '@/lib/dmarc-rows'
import type { SiteToolDmarcFilesProps } from '@/types/interfaces/site-tool-dmarc-report-viewer'
import { X } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { cn } from '@repo/ui/lib/utils'

export function DmarcReportViewerFiles({ files, onRemove }: SiteToolDmarcFilesProps) {
  return (
    <ul
      aria-label={m['site.tools.dmarcReportViewer.opened']()}
      className={SITE_TOOL_DMARC_FILES_CLASS}
    >
      {files.map((file) => (
        <li key={file.id} className="flex items-start gap-3 py-2.5 pl-4 pr-2">
          <div className="min-w-0 flex-1 py-0.5">
            <p title={file.name} className="text-foreground truncate text-sm leading-5">
              {file.name}
            </p>
            <p
              className={cn(
                'break-words text-[13px] leading-5',
                file.error ? 'text-danger-text' : 'text-muted-foreground',
              )}
            >
              {dmarcFileLine(file)}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={m['site.tools.dmarcReportViewer.remove']({ name: file.name })}
            onClick={() => onRemove(file.id)}
          >
            <X className="size-4" />
          </Button>
        </li>
      ))}
    </ul>
  )
}
