import type { SettingsRowProps } from '#ui/types/interfaces/settings'
import { SETTINGS_ROW_CLASS } from '#ui/constants/settings'
import { RequiredMark } from '#ui/components/required-mark'
import { DocsLink } from '#ui/components/settings/docs-link'
import { DOCS_LINK_INLINE_CLASS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

export function SettingsRow({
  label,
  icon: Glyph,
  value,
  docs,
  required,
  hint,
  badge,
  action,
  children,
  className,
  childrenClassName,
  rowMenu,
}: SettingsRowProps) {
  return (
    <div data-row-menu={rowMenu ? '' : undefined} className={cn(SETTINGS_ROW_CLASS, className)}>
      <div className="min-w-0 flex-1 basis-40 max-sm:basis-56">
        <div
          className={cn(
            'text-foreground text-support font-medium',
            (Glyph || badge) && 'flex flex-wrap items-center gap-2',
          )}
        >
          {Glyph && <Glyph aria-hidden className="text-muted-foreground size-4 shrink-0" />}
          {required ? (
            <span>
              {label}
              <RequiredMark />
            </span>
          ) : (
            label
          )}
          {badge}
        </div>
        {(value !== undefined || docs) && (
          <div className="text-muted-foreground mt-0.5 break-words text-support ds:leading-5">
            {value}
            {docs && (
              <DocsLink
                slug={docs.slug}
                label={docs.label}
                className={cn(DOCS_LINK_INLINE_CLASS, value !== undefined && 'ms-1.5')}
              />
            )}
          </div>
        )}
        {hint && (
          <div className="text-muted-foreground/70 ds:text-muted-foreground mt-1 text-caption leading-snug">
            {hint}
          </div>
        )}
        {children && <div className={childrenClassName ?? 'mt-3'}>{children}</div>}
      </div>
      {action && (
        <div className="flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2">
          {action}
        </div>
      )}
    </div>
  )
}
