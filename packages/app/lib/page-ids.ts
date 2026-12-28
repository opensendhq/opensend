import {
  ACTIVITY_HEX_BASE,
  ACTIVITY_HEX_WIDTH,
  ACTIVITY_HEX_ZERO,
  ACTIVITY_ID_BYTES,
} from '@/constants/activity-tracker'

let tab: string | null = null

let view: string | null = null

export const newId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(ACTIVITY_ID_BYTES)), (byte) =>
    byte.toString(ACTIVITY_HEX_BASE).padStart(ACTIVITY_HEX_WIDTH, ACTIVITY_HEX_ZERO),
  ).join('')

export const tabIdOf = (): string => {
  tab ??= newId()
  return tab
}

export const viewIdOf = (): string => {
  view ??= newId()
  return view
}

export const nextViewId = (): string => {
  view = newId()
  return view
}
