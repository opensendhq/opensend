import {
  COLOR_AREA_KEY_STEP,
  COLOR_AREA_OVERLAY,
  COLOR_THUMB_CLASS,
  HUE_MAX,
  HUE_SLIDER_CLASS,
  HUE_TRACK_GRADIENT,
} from '#ui/constants/ui'
import { hexToHsv, hsvToHex, nudgeStep } from '#ui/lib/css-values'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'
import { useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import type { ColorPickerProps } from '#ui/types/interfaces/ui'
import type { Hsv } from '#ui/types/interfaces/lib'
import { clampUnit } from '#ui/lib/color-picker'

export function ColorPicker({ value, onChange, className }: ColorPickerProps) {
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value))
  const [seen, setSeen] = useState(value)

  if (value !== seen) {
    setSeen(value)
    if (hsvToHex(hsv) !== value.toLowerCase()) setHsv(hexToHsv(value))
  }

  const apply = (next: Hsv) => {
    const hex = hsvToHex(next)
    setHsv(next)
    setSeen(hex)
    onChange(hex)
  }

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    apply({
      h: hsv.h,
      s: clampUnit((event.clientX - box.left) / box.width),
      v: clampUnit(1 - (event.clientY - box.top) / box.height),
    })
  }

  const onAreaKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = COLOR_AREA_KEY_STEP * (event.shiftKey ? 10 : 1)
    const moves: Record<string, Hsv> = {
      ArrowLeft: { ...hsv, s: clampUnit(hsv.s - step) },
      ArrowRight: { ...hsv, s: clampUnit(hsv.s + step) },
      ArrowUp: { ...hsv, v: clampUnit(hsv.v + step) },
      ArrowDown: { ...hsv, v: clampUnit(hsv.v - step) },
    }
    const next = moves[event.key]
    if (!next) return
    event.preventDefault()
    apply(next)
  }

  const hex = hsvToHex(hsv)

  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={m['app.blockInspector.colourArea']()}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={hex}
        className="focus-visible:ring-ring relative h-32 w-full touch-none rounded-md focus-visible:outline-none focus-visible:ring-2"
        style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)`, backgroundImage: COLOR_AREA_OVERLAY }}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          pick(event)
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event)
        }}
        onKeyDown={onAreaKey}
      >
        <span
          className={COLOR_THUMB_CLASS}
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: hex }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={HUE_MAX}
        step={1}
        value={Math.round(hsv.h)}
        aria-label={m['app.blockInspector.hue']()}
        className={HUE_SLIDER_CLASS}
        style={{ backgroundImage: HUE_TRACK_GRADIENT }}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          const direction = event.key === 'ArrowRight' ? 1 : -1
          const hue = Math.min(HUE_MAX, Math.max(0, hsv.h + direction * nudgeStep(event)))
          apply({ ...hsv, h: hue })
        }}
        onChange={(event) => apply({ ...hsv, h: Number(event.target.value) })}
      />
    </div>
  )
}
