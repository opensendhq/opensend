import {
  ACTION_BUTTON_KEY_JOINER,
  ACTION_BUTTON_OVERLAY_SELECTOR,
} from '#ui/constants/action-button'
import { spokenLabel, toTokens } from '#ui/lib/kbd'

export const hotkeyOf = (keys: string | string[]): string =>
  toTokens(keys).join(ACTION_BUTTON_KEY_JOINER)

export const ariaShortcutOf = (keys: string | string[], mac: boolean): string =>
  toTokens(keys)
    .map((key) => spokenLabel(key, mac))
    .join(ACTION_BUTTON_KEY_JOINER)

export const overlayIsOpen = (): boolean =>
  Boolean(document.querySelector(ACTION_BUTTON_OVERLAY_SELECTOR))
