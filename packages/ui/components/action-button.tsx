import { Button } from '#ui/components/button'
import { Kbd } from '#ui/components/kbd'
import { BUTTON_KEY_HINT_TONES } from '#ui/constants/ui'
import { useIsMac } from '#ui/hooks/use-is-mac'
import { ariaShortcutOf, hotkeyOf, overlayIsOpen } from '#ui/lib/action-button'
import { toTokens } from '#ui/lib/kbd'
import type { ActionButtonProps } from '#ui/types/interfaces/action-button'
import { useComposedRefs } from 'radix-ui/internal'
import { useRef } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'

export function ActionButton({
  keys,
  bind = true,
  children,
  variant,
  disabled,
  ref,
  ...props
}: ActionButtonProps) {
  const button = useRef<HTMLButtonElement>(null)
  const held = useComposedRefs(button, ref)
  const mac = useIsMac()

  useHotkeys(
    hotkeyOf(keys),
    () => {
      if (overlayIsOpen()) return
      button.current?.click()
    },
    { enabled: bind && !disabled, preventDefault: true, useKey: toTokens(keys).length === 1 },
    [bind, disabled],
  )

  return (
    <Button
      ref={held}
      variant={variant}
      disabled={disabled}
      aria-keyshortcuts={ariaShortcutOf(keys, mac)}
      {...props}
    >
      {children}
      <Kbd
        aria-hidden
        keys={keys}
        tone={BUTTON_KEY_HINT_TONES[variant ?? 'default']}
        className="-mr-1 hidden sm:inline-flex"
      />
    </Button>
  )
}
