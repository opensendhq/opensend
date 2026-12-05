import { DOCS_FACE_INDICATOR_ID, DOCS_FACE_ORDER } from '@/constants/docs'
import {
  DOCS_FACE_OPTIONS,
  docsFaceMethodPath,
  docsFaceMethods,
  docsFaceResourcePath,
} from '@/constants/docs-faces'
import type { DocsFaceSwitchProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'
import { SegmentedLinks } from '@repo/ui/components/segmented-links'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'

export function DocsFaceSwitch({ face, resource, methods, call, className }: DocsFaceSwitchProps) {
  const faces = DOCS_FACE_ORDER.filter((entry) =>
    docsFaceMethods(entry, methods).some((method) => call === undefined || method.call === call),
  )

  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-2', className)}>
      <span className="text-muted-foreground text-[13px] max-md:hidden">
        {m['docs.faces.prompt']()}
      </span>
      <SegmentedLinks
        aria-label={m['docs.faces.label']()}
        size={SEGMENTED_TABS_SIZES.COMPACT}
        value={face}
        indicatorId={DOCS_FACE_INDICATOR_ID}
        className="max-md:w-full"
        items={faces.map((entry) => ({
          value: entry,
          label: DOCS_FACE_OPTIONS[entry].label(),
          icon: DOCS_FACE_OPTIONS[entry].icon,
          href:
            call === undefined
              ? docsFaceResourcePath(entry, resource)
              : docsFaceMethodPath(entry, resource, call),
        }))}
      />
    </div>
  )
}
