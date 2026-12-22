import { CodeTokens } from '#ui/components/code-tokens'
import { CopyButton } from '#ui/components/copy-button'
import { PropertyValue } from '#ui/components/property-value'
import { PROPERTY_ROW_CLASS, PROPERTY_ROW_COPY_CLASS } from '#ui/constants/shell'
import { tokensText } from '#ui/lib/tokens-text'
import { cn } from '#ui/lib/utils'
import type { PropertyRowProps } from '#ui/types/interfaces/shell'
import { m } from '@repo/messages/paraglide/messages'

export function PropertyRow({ item }: PropertyRowProps) {
  const copy = item.copy ?? (item.tokens ? tokensText(item.tokens) : undefined)
  const code = item.mono || item.tokens !== undefined
  const value = item.tokens ? (
    <CodeTokens tokens={item.tokens} breakable />
  ) : (
    <PropertyValue item={item} />
  )
  const control =
    item.action ??
    (copy ? (
      <CopyButton value={copy} face="outline" className={PROPERTY_ROW_COPY_CLASS}>
        {m['common.actions.copy']()}
        <span className="sr-only"> {item.label}</span>
      </CopyButton>
    ) : null)

  return (
    <div className={PROPERTY_ROW_CLASS}>
      <dt className="text-muted-foreground text-xs font-medium">{item.label}</dt>
      <dd
        className={cn(
          'text-foreground col-start-1 min-w-0 leading-6 [overflow-wrap:anywhere]',
          code ? 'text-[12.5px]' : 'text-sm',
        )}
      >
        {code ? <code className="font-code select-all">{value}</code> : value}
      </dd>
      {control ? <dd className="col-start-2 row-span-2 row-start-1">{control}</dd> : null}
    </div>
  )
}
