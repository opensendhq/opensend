import type { PanelProps } from '#ui/types/interfaces/overview'

export function Panel({ title, hint, wide = false, action, children }: PanelProps) {
  return (
    <section
      className={`bg-card ds:rounded-surface min-w-0 rounded-2xl border px-5 py-4 ${wide ? 'col-span-full' : ''}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-foreground text-support font-medium ds:text-sm">{title}</h3>
          <p className="text-muted-foreground/80 ds:text-muted-foreground mt-0.5 truncate text-[10px] leading-snug ds:text-xs">
            {hint}
          </p>
        </div>
        {action ? <div className="-my-1 shrink-0">{action}</div> : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}
