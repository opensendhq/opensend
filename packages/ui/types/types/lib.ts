import type { CHART_INK_SURFACES, GLASS_SOURCES, PAGE_SIZES } from '#ui/constants/lib'
import type { ComponentType, ReactNode } from 'react'
import type { UI_PREF_WRITE_MODES } from '#ui/constants/ui-prefs'
import type { AreaVariant } from '#ui/types/types/dither-kit'
import type { LateModule } from '#ui/types/interfaces/lib'
import type { ExternalToast } from 'sonner'

export type HexColor = `#${string}`

export type ChartInkSurface = (typeof CHART_INK_SURFACES)[keyof typeof CHART_INK_SURFACES]

export type ChartInkRgb = readonly [number, number, number]

export type ChartSlot = { readonly color: HexColor; readonly variant: AreaVariant }

export type ChartInk = {
  readonly surface: ChartInkSurface
  readonly accent: HexColor
  readonly chromatic: boolean
  readonly token: number
  readonly series: HexColor
  readonly ordered: readonly HexColor[]
  readonly categorical: readonly ChartSlot[]
  readonly other: ChartSlot
}

export type Oklch = { L: number; C: number; h: number }

export type GlassSource = (typeof GLASS_SOURCES)[keyof typeof GLASS_SOURCES]

export type PageSize = (typeof PAGE_SIZES)[number]

export type ChunkLoad = () => Promise<unknown>

export type LateLoad<Props = object> = () => Promise<LateModule<Props>>

export type LatePart<Props = object> = ComponentType<Props>

export type Settle = (elevated: boolean) => void

export type Listener = (active: boolean) => void

export type SeenWatcher = (seen: boolean, below: boolean) => void

export type ToastDescription = Exclude<ReactNode, null | undefined | boolean>

export type ToastDetails = Omit<
  ExternalToast,
  'description' | 'duration' | 'icon' | 'closeButton'
> & {
  description: ToastDescription
}

export type ToastOutcome = ToastDetails & { message: ReactNode }

export type ToastPromiseData<T> = Omit<
  ExternalToast,
  'description' | 'duration' | 'icon' | 'closeButton'
> & {
  loading: ReactNode
  success: ToastOutcome | ((data: T) => ToastOutcome)
  error: ToastOutcome | ((cause: unknown) => ToastOutcome)
  finally?: () => void | Promise<void>
}

export type ToastFn = (message: ReactNode, data?: ExternalToast) => string | number

export type UiPrefWriteMode = (typeof UI_PREF_WRITE_MODES)[keyof typeof UI_PREF_WRITE_MODES]

export type LengthReading = { ok: true; value: string | undefined } | { ok: false }

export type PageSizeOptions = readonly [25, 50, 75, 100]
