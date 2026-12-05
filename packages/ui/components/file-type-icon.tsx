import { FILE_ICON_COMPONENTS, FILE_ICON_NAMES, FILE_ICONS } from '#ui/constants/mail'
import type { FileTypeIconProps } from '#ui/types/interfaces/ui'

export function FileTypeIcon({ filename }: FileTypeIconProps) {
  const extension = filename.split('.').pop()?.toLowerCase() ?? ''
  const name = FILE_ICONS[extension] ?? FILE_ICON_NAMES.FILE_TEXT
  const Icon = FILE_ICON_COMPONENTS[name]

  return <Icon className="text-muted-foreground size-4 shrink-0" />
}
