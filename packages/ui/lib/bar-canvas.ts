import type { ChartContextValue } from '#ui/types/types/dither-kit'
import type { BarLoopArgs } from '#ui/types/interfaces/dither-kit'
import { clamp01, easeOutCubic, floorMark, paintColumn } from '#ui/components/dither-kit/dither-paint'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import { AREA_VARIANTS, BLOOM_LEVELS, MARK_DIM, STACK_TYPES, STAGGER } from '#ui/constants/dither-kit'

export function markerOf(s: ChartContextValue): number | null {
  return s.hoverIndex ?? s.markerIndex
}

export function startBarLoop({
  canvas,
  bloomCanvas,
  cols,
  rows,
  width,
  animate: animateProp,
  state,
  targets: targetsRef,
}: BarLoopArgs): (() => void) | undefined {
  const c = canvas.getContext('2d')
  if (!c || cols <= 0 || rows <= 0) return undefined
  canvas.width = cols
  canvas.height = rows

  const bloomCtx = bloomCanvas?.getContext('2d') ?? null
  if (bloomCanvas) {
    bloomCanvas.width = cols
    bloomCanvas.height = rows
  }

  const animate = animateProp && !prefersStillMotion()
  const duration = state.current.animationDuration
  const fx = cols / Math.max(width, 1)

  const barProgress = (i: number, len: number, prog: number) => {
    if (!animate) return 1
    const start = len > 1 ? (i / (len - 1)) * STAGGER : 0
    return easeOutCubic(clamp01((prog - start) / (1 - STAGGER)))
  }

  const paint = (prog: number) => {
    const s = state.current
    c.clearRect(0, 0, cols, rows)
    const stacked = s.stackType === STACK_TYPES.STACKED || s.stackType === STACK_TYPES.PERCENT
    const keys = s.configKeys
    const marker = markerOf(s)
    keys.forEach((key, si) => {
      const t = targetsRef.current[key]
      if (!t) return
      const seed = s.seedOf(key)
      const variant = s.seriesSpecs[key]?.variant ?? AREA_VARIANTS.GRADIENT
      const emphasis = s.selectedDataKey ?? s.focusDataKey
      const selDim = emphasis !== null && emphasis !== key ? 0.3 : 1
      for (let i = 0; i < s.dataLength; i++) {
        const bp = barProgress(i, s.dataLength, prog)
        const base = t.base[i] ?? rows - 1
        const target = floorMark(base, t.top[i] ?? base)
        const grown = base + (target - base) * bp
        const top = Math.min(grown, base)
        const bottom = Math.max(grown, base)
        const active = marker === i
        const markDim = marker != null && !active ? MARK_DIM : 1
        const slot = s.barSlot(i, si, keys.length)
        const c0 = Math.round(slot.x * fx)
        const c1 = Math.round((slot.x + slot.width) * fx)
        for (let x = c0; x < c1; x++) {
          paintColumn(c, x, top, bottom, seed, {
            variant,
            intensity: intensity + (active ? 0.4 : 0),
            dim: selDim * markDim,
            stacked,
          })
        }
      }
    })
  }

  let raf = 0
  let animStart = 0
  let lastProg = -1
  let lastRevision = state.current.revision
  let intensity = 0
  let needsFill = true
  let lastPaintSig = ''
  let lastSelected: string | null | undefined = Symbol() as never
  let lastMarker: number | null | undefined = Symbol() as never

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw)
    const s = state.current
    if (!s.ready) return
    if (bloomCtx) {
      const on = s.bloom !== BLOOM_LEVELS.OFF && (!s.bloomOnHover || s.isMouseInChart || s.hovered)
      if (on) {
        bloomCtx.clearRect(0, 0, cols, rows)
        bloomCtx.drawImage(canvas, 0, 0)
      }
    }
    if (s.revision !== lastRevision) {
      lastRevision = s.revision
      animStart = 0
      lastProg = -1
    }
    if (!animStart) animStart = now
    const still = prefersStillMotion()
    const prog = animate && !still ? Math.min(1, (now - animStart) / duration) : 1

    if (prog !== lastProg) {
      lastProg = prog
      needsFill = true
    }
    const emphasisNow = s.selectedDataKey ?? s.focusDataKey
    if (emphasisNow !== lastSelected) {
      lastSelected = emphasisNow
      needsFill = true
    }
    const markerNow = markerOf(s)
    if (markerNow !== lastMarker) {
      lastMarker = markerNow
      needsFill = true
    }
    const itTarget = s.isMouseInChart || s.hovered ? 1 : 0
    if (Math.abs(intensity - itTarget) > 0.001) {
      intensity += (itTarget - intensity) * (still ? 1 : 0.16)
      needsFill = true
    } else intensity = itTarget

    const paintSig = `${s.stackType}|${s.configKeys
      .map((k) => s.seriesSpecs[k]?.variant ?? '')
      .join(',')}`
    if (paintSig !== lastPaintSig) {
      lastPaintSig = paintSig
      needsFill = true
    }

    if (!needsFill) return
    paint(prog)
    needsFill = false
  }

  raf = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(raf)
}
