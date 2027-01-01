export const FOCUS_KEY_STEPS: Record<string, number> = {
  ArrowDown: 1,
  ArrowUp: -1,
  Home: Number.NEGATIVE_INFINITY,
  End: Number.POSITIVE_INFINITY,
}

export const THEME_WIPE_ATTRIBUTE: string = 'data-theme-wipe'

export const DATA_TABLE_ROW_LINK_SELECTOR: string = '[data-row-link]'

export const INVALID_FIELD_SELECTOR: string = '[aria-invalid="true"]'

export const FOCUS_FREE_SELECTOR: string =
  'body, main, [role="toolbar"][data-state="closed"] *'

export const KEY_SEQUENCE_TIMEOUT_MS: number = 1200
