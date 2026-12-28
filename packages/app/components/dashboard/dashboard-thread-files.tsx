import type { DashboardThreadFilesProps } from '@/types/interfaces/dashboard-thread'
import { FileTypeIcon } from '@repo/ui/components/file-type-icon'
import { FigureContext } from '@repo/ui/lib/figure-context'
import { DownloadSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { formatBytes } from '@repo/ui/lib/files'
import { Hint } from '@repo/ui/components/hint'
import { use } from 'react'

export function DashboardThreadFiles({ files }: DashboardThreadFilesProps) {
  const inFigure = use(FigureContext)
  if (files.length === 0) return null

  return (
    <ul
      aria-label={m['dashboard.composer.files']()}
      className="flex flex-wrap gap-2"
      data-demo="thread-files"
    >
      {files.map((file) => {
        const name = file.filename || m['dashboard.thread.unnamedFile']()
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
            {file.downloadUrl && inFigure ? (
              <Button type="button" size="sm" variant="outline" className="max-w-full font-normal">
                {face}
                <DownloadSimple />
              </Button>
            ) : file.downloadUrl ? (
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
              <Hint label={m['dashboard.thread.notKept']()}>
                <span className="inline-flex max-w-full">
                  <Button type="button" disabled size="sm" variant="outline" className="font-normal">
                    {face}
                  </Button>
                </span>
              </Hint>
            )}
          </li>
        )
      })}
    </ul>
  )
}
