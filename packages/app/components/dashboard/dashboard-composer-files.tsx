import type { DashboardComposerFilesProps } from '@/types/interfaces/dashboard-composer'
import { FileTile } from '@repo/ui/components/file-tile'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardComposerFiles({
  files,
  coming,
  waits,
  disabled,
  onRemove,
  onDrop,
}: DashboardComposerFilesProps) {
  if (files.length + coming.length === 0) return null

  return (
    <ul
      aria-label={m['dashboard.composer.files']()}
      className="grid gap-2 sm:grid-cols-2"
      data-demo="composer-files"
    >
      {files.map((file) => (
        <FileTile
          key={file.id}
          name={file.filename}
          size={file.size ?? 0}
          disabled={disabled || waits}
          onRemove={() => onRemove(file)}
        />
      ))}
      {coming.map(({ key, file }) => (
        <FileTile
          key={key}
          name={file.name}
          size={file.size}
          file={file}
          disabled={disabled}
          onRemove={() => onDrop(key)}
          className="animate-pulse opacity-70"
        />
      ))}
    </ul>
  )
}
