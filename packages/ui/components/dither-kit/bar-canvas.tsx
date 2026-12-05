import { backingSize, bloomLayerStyle } from '#ui/components/dither-kit/dither-paint'
import { useChart } from '#ui/hooks/use-chart'
import { useEffect, useMemo, useRef } from 'react'
import type { Bars } from '#ui/types/types/dither-kit'
import { startBarLoop } from '#ui/lib/bar-canvas'

export function BarCanvas() {
  const ctx = useChart()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bloomRef = useRef<HTMLCanvasElement>(null)

  const { width, height } = ctx.plot
  const { cols, rows } = backingSize(width, height)
  const { ready, configKeys, bands, y } = ctx
  const animateProp = ctx.animate

  const targets = useMemo(() => {
    const out: Record<string, Bars> = {}
    if (!ready) return out
    const h = height || 1
    for (const key of configKeys) {
      const band = bands[key]
      if (!band) continue
      out[key] = {
        top: band.map((b) => (y(b[1]) / h) * (rows - 1)),
        base: band.map((b) => (y(b[0]) / h) * (rows - 1)),
      }
    }
    return out
  }, [ready, configKeys, bands, y, height, rows])

  const state = useRef(ctx)
  const targetsRef = useRef(targets)
  useEffect(() => {
    state.current = ctx
    targetsRef.current = targets
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    return startBarLoop({
      canvas,
      bloomCanvas: bloomRef.current,
      cols,
      rows,
      width,
      animate: animateProp,
      state,
      targets: targetsRef,
    })
  }, [cols, rows, width, animateProp])

  const bloomActive = ctx.bloomOnHover ? ctx.isMouseInChart || ctx.hovered : true
  const bloom = bloomLayerStyle(ctx.bloom, bloomActive)
  const pos = {
    left: ctx.margins.left,
    top: ctx.margins.top,
    width,
    height,
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute"
        style={{ ...pos, imageRendering: 'pixelated' }}
      />
      <canvas
        ref={bloomRef}
        className="pointer-events-none absolute"
        style={{
          ...pos,
          transition: 'opacity var(--hover-duration) var(--hover-ease)',
          ...(bloom ?? { opacity: 0 }),
        }}
      />
    </>
  )
}
