import { KEY_HINT_MARK } from '#ui/constants/generals'
import { KBD_CHORD_JOINER, KBD_SEQUENCE_JOINER } from '#ui/constants/kbd'
import { KBD_SEPARATORS, MODIFIERS } from '#ui/constants/ui'
import type { KbdProps } from '#ui/types/interfaces/ui'
import { cva } from 'class-variance-authority'
import { useIsMac } from '#ui/hooks/use-is-mac'
import { Fragment } from 'react'
import { cn } from '#ui/lib/utils'
import { keyGlyph, keyLabel, spokenLabel, toTokens } from '#ui/lib/kbd'

const capVariants = cva(
  'inline-flex shrink-0 select-none items-center justify-center rounded border font-mono leading-none ds:rounded-[5px] ds:font-sans ds:font-medium ds:shadow-none',
  {
    variants: {
      size: {
        sm: 'h-5 min-w-5 px-1 text-[10px] ds:text-[11px] ds:[&_svg]:size-3',
        md: 'h-6 min-w-6 px-1.5 text-[11px] ds:text-xs ds:[&_svg]:size-3.5',
        lg: 'h-7 min-w-7 px-2 text-xs ds:text-support ds:[&_svg]:size-4',
      },
      tone: {
        default:
          'bg-background text-muted-foreground border-border shadow-[0_1px_0_0_var(--border)] ds:border-gray-a5 ds:bg-gray-a3',
        inverted: 'bg-primary-foreground/15 text-primary-foreground border-primary-foreground/25',
        destructive:
          'bg-destructive-foreground/15 text-destructive-foreground border-destructive-foreground/25',
        brand: 'border-[#F7F4EC]/25 bg-[#F7F4EC]/15 text-[#F7F4EC]',
        brandLight: 'border-[#141210]/15 bg-[#141210]/5 text-[#141210]/70',
        ghost:
          'border-transparent bg-transparent text-muted-foreground ds:border-gray-a5 ds:bg-gray-a3',
        tooltip:
          'border-background/25 bg-background/15 text-background dark:border-white/20 dark:bg-white/10 dark:text-secondary-foreground',
        frame:
          'bg-panelLight text-muted-foreground border-border shadow-[0_1px_0_0_var(--border)] dark:border-white/10 dark:bg-white/10 dark:shadow-none ds:border-gray-a5 ds:bg-gray-a3',
      },
    },
    defaultVariants: { size: 'sm', tone: 'default' },
  },
)

export function Kbd({
  keys,
  separator = KBD_SEPARATORS.AUTO,
  srLabel,
  size,
  tone,
  className,
  ...props
}: KbdProps) {
  const mac = useIsMac()
  const tokens = toTokens(keys)

  const isSequence = tokens.length > 1 && !tokens.some((k) => MODIFIERS.has(k.toLowerCase()))
  const joiner =
    separator === KBD_SEPARATORS.AUTO
      ? isSequence
        ? KBD_SEQUENCE_JOINER
        : KBD_CHORD_JOINER
      : separator
  const chord = joiner === KBD_CHORD_JOINER

  const spoken = tokens.map((k) => spokenLabel(k, mac)).join(isSequence ? ' then ' : ' + ')

  return (
    <span
      className={cn(
        'inline-flex items-center',
        joiner === KBD_SEPARATORS.NONE ? 'gap-0.5' : 'gap-1',
        chord && 'ds:gap-0.5',
        className,
      )}
      {...props}
      {...{ [KEY_HINT_MARK]: '' }}
    >
      <span className="sr-only">{srLabel ?? spoken}</span>
      {tokens.map((token, i) => {
        const Glyph = keyGlyph(token, mac)

        return (
          <Fragment key={tokens.slice(0, i + 1).join('+')}>
            {i > 0 && joiner !== KBD_SEPARATORS.NONE && (
              <span
                aria-hidden
                className={cn(
                  'text-muted-foreground/60 ds:text-muted-foreground text-[10px] lowercase ds:text-[11px]',
                  chord && 'ds:hidden',
                )}
              >
                {joiner}
              </span>
            )}
            <kbd aria-hidden className={cn(capVariants({ size, tone }))}>
              {Glyph ? (
                <>
                  <span className="ds:hidden">{keyLabel(token, mac)}</span>
                  <Glyph aria-hidden weight="bold" className="ds:block hidden" />
                </>
              ) : (
                keyLabel(token, mac)
              )}
            </kbd>
          </Fragment>
        )
      })}
    </span>
  )
}

export { capVariants }
