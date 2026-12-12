import type { FileDropZoneProps } from '#ui/types/interfaces/ui'
import { UploadSimple } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { cn } from '#ui/lib/utils'
import { answersFileDrag, dropLandsInside } from '#ui/lib/file-drop-zone'
import { usePasteFiles } from '#ui/hooks/use-paste-files'

export function FileDropZone({
  onFiles,
  disabled = false,
  paste = false,
  title,
  hint,
  children,
  className,
}: FileDropZoneProps) {
  const depth = useRef(0)
  const [over, setOver] = useState(false)
  const { onPasteCapture } = usePasteFiles({ onFiles, disabled: disabled || !paste })

  useEffect(() => {
    const reset = () => {
      depth.current = 0
      setOver(false)
    }
    window.addEventListener('dragend', reset)
    window.addEventListener('drop', reset)
    return () => {
      window.removeEventListener('dragend', reset)
      window.removeEventListener('drop', reset)
    }
  }, [])

  const takes = (event: DragEvent<HTMLDivElement>): boolean => !disabled && dropLandsInside(event)

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (!answersFileDrag(event)) return
    event.preventDefault()
    if (!takes(event)) return
    depth.current += 1
    setOver(true)
  }

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!answersFileDrag(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = takes(event) ? 'copy' : 'none'
  }

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const next = event.relatedTarget
    const stillInside = next instanceof Node && event.currentTarget.contains(next)
    depth.current = stillInside ? Math.max(0, depth.current - 1) : 0
    if (depth.current === 0) setOver(false)
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    if (!answersFileDrag(event)) return
    event.preventDefault()
    depth.current = 0
    setOver(false)
    if (!takes(event)) return
    const files = Array.from(event.dataTransfer.files)
    if (files.length > 0) onFiles(files)
  }

  return (
    <div
      className={cn('relative', className)}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onPasteCapture={onPasteCapture}
    >
      {children}
      {over && !disabled && (
        <div className="bg-panelLight dark:bg-panelDark animate-in fade-in-0 pointer-events-none absolute inset-2 z-30 flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[var(--accent-solid)] text-center duration-150">
          <UploadSimple className="size-6 text-[var(--accent-solid)]" weight="bold" />
          <p className="text-sm font-medium">{title}</p>
          {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
        </div>
      )}
    </div>
  )
}
