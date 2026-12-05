import type { PasteFilesHandlers, UsePasteFilesOptions } from '#ui/types/interfaces/hooks'
import { pastedFiles } from '#ui/lib/clipboard-files'
import type { ClipboardEvent } from 'react'

export function usePasteFiles({
  onFiles,
  disabled = false,
  inline,
}: UsePasteFilesOptions): PasteFilesHandlers {
  const onPasteCapture = (event: ClipboardEvent<HTMLElement>) => {
    const target = event.target instanceof Node ? event.target : null
    if (disabled || !target || !event.currentTarget.contains(target)) return
    const files = pastedFiles(event.clipboardData)
    if (!files.length) return
    event.preventDefault()
    event.stopPropagation()
    const inlineHere = inline?.within()?.contains(target) ? inline : null
    const kept = inlineHere ? files.filter(inlineHere.accepts) : []
    const rest = inlineHere ? files.filter((file) => !inlineHere.accepts(file)) : files
    if (inlineHere && kept.length) inlineHere.insert(kept)
    if (rest.length) onFiles(rest)
  }

  return { onPasteCapture }
}
