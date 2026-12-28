import type { DashboardThreadFilesProps } from '@/types/interfaces/dashboard-thread'
import { filesMissing, threadFileName } from '@/lib/dashboard-thread-email'
import { FileTypeIcon } from '@repo/ui/components/file-type-icon'
import { FigureContext } from '@repo/ui/lib/figure-context'
import { DownloadSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { formatBytes } from '@repo/ui/lib/files'
import { use } from 'react'

export function DashboardThreadFiles({ files }: DashboardThreadFilesProps) {
  const inFigure = use(FigureContext)
  if (files.length === 0) return null

  return (
    <div className="grid gap-2">
      <ul
        aria-label={m['dashboard.composer.files']()}
        className="flex flex-wrap gap-2"
        data-demo="thread-files"
      >
        {files.map((file) => {
          const name = threadFileName(file)
          const face = (
            <>
              <FileTypeIcon filename={name} />
              <span className="truncate">{name}</span>
              {file.size === null ? null : (
                <span className="text-muted-foreground shrink-0 tabular-nums">
                  {formatBytes(file.size)}
                </span>
              )}
            </>
          )
          return (
            <li key={file.id} className="max-w-full min-w-0">
              {file.downloadUrl && !inFigure ? (
                <Button asChild size="sm" variant="outline" className="max-w-full font-normal">
                  <a
                    href={file.downloadUrl}
                    download={name}
                    aria-label={m['dashboard.thread.download']({ name })}
                  >
                    {face}
                    <DownloadSimple />
                  </a>
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!file.downloadUrl}
                  className="max-w-full font-normal"
                >
                  {face}
                  {file.downloadUrl ? <DownloadSimple /> : null}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      {filesMissing(files).map((line) => (
        <p key={line} className="text-muted-foreground text-caption [overflow-wrap:anywhere]">
          {line}
        </p>
      ))}
    </div>
  )
}
