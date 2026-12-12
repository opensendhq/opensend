import { DASHBOARD_DESIGN_KIND_DETAILS } from '@/constants/dashboard-design-panels'
import { designLayerPreview } from '@/lib/dashboard-design-layers'
import type { DesignSystemEditorOutlineProps } from '@/types/interfaces/dashboard-design-panels'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemEditorOutline({
  body,
  selectedId,
  onSelect,
}: DesignSystemEditorOutlineProps) {
  return (
    <ul className="flex flex-col gap-1">
      {body.map((block) => {
        const detail = DASHBOARD_DESIGN_KIND_DETAILS[block.kind]
        const Icon = detail.icon
        const preview = designLayerPreview(block)
        return (
          <li key={block.id}>
            <button
              type="button"
              data-outline={block.id}
              aria-pressed={block.id === selectedId}
              onClick={() => onSelect(block.id === selectedId ? null : block.id)}
              className={cn(
                'focus-visible:ring-ring flex w-full items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-caption outline-none focus-visible:ring-2',
                block.id === selectedId ? 'border-foreground' : 'hover:bg-[var(--glass-fill)]',
              )}
            >
              <Icon aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
              <span className="shrink-0 font-medium">{detail.label()}</span>
              {preview ? (
                <span className="text-muted-foreground min-w-0 flex-1 truncate">{preview}</span>
              ) : null}
              {block.style ? (
                <span className="text-muted-foreground ml-auto shrink-0 font-mono text-[10px]">
                  {Object.keys(block.style).length}
                </span>
              ) : null}
            </button>
            {block.children?.length ? (
              <div className="border-border/60 ml-3 mt-1 border-l pl-2">
                <DesignSystemEditorOutline
                  body={block.children}
                  selectedId={selectedId}
                  onSelect={onSelect}
                />
              </div>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
