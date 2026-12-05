import {
  FILE_TILE_CLASS,
  FILE_TILE_PLAY_CLASS,
  FILE_TILE_PREVIEW_CLASS,
  FILE_TILE_REMOVE_CLASS,
  FILE_TILE_THUMB_CLASS,
  VIDEO_POSTER_FRAGMENT,
} from '#ui/constants/ui'
import type { FileTileProps } from '#ui/types/interfaces/ui'
import { FILE_KIND_PREFIXES } from '#ui/constants/files'
import { FileTypeIcon } from '#ui/components/file-type-icon'
import { Play, X } from '@phosphor-icons/react'
import { Hint } from '#ui/components/hint'
import { formatBytes } from '#ui/lib/files'
import { m } from '@repo/messages/paraglide/messages'
import { useCallback } from 'react'
import { cn } from '#ui/lib/utils'

export function FileTile({ name, size, file, disabled, onRemove, className }: FileTileProps) {
  const holdsBytes = Boolean(file && file.size > 0)
  const isImage = holdsBytes && Boolean(file?.type.startsWith(FILE_KIND_PREFIXES.IMAGE))
  const isVideo = holdsBytes && Boolean(file?.type.startsWith(FILE_KIND_PREFIXES.VIDEO))

  const showPreview = useCallback(
    (node: HTMLImageElement | HTMLVideoElement | null) => {
      if (!node || !file) return
      const url = URL.createObjectURL(file)
      node.src = node instanceof HTMLVideoElement ? `${url}${VIDEO_POSTER_FRAGMENT}` : url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )

  return (
    <li className={cn(FILE_TILE_CLASS, className)}>
      <span className={FILE_TILE_THUMB_CLASS}>
        {isImage ? (
          <img ref={showPreview} alt="" className={FILE_TILE_PREVIEW_CLASS} />
        ) : isVideo ? (
          <>
            <video
              ref={showPreview}
              aria-hidden
              muted
              playsInline
              preload="metadata"
              className={FILE_TILE_PREVIEW_CLASS}
            />
            <Play className={FILE_TILE_PLAY_CLASS} />
          </>
        ) : (
          <FileTypeIcon filename={name} />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <Hint label={name}>
          <span className="text-foreground truncate text-[12.5px] font-medium leading-4">
            {name}
          </span>
        </Hint>
        <span className="text-muted-foreground text-[11px] leading-4 tabular-nums">
          {formatBytes(size)}
        </span>
      </span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={m['app.emailComposer.removeAttachmentAria']({ name })}
          className={FILE_TILE_REMOVE_CLASS}
        >
          <X className="size-3" />
        </button>
      ) : null}
    </li>
  )
}
