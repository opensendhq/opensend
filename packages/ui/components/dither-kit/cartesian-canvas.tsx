import { backingSize, bloomLayerStyle, resample } from '#ui/components/dither-kit/dither-paint'
import { useChart } from '#ui/hooks/use-chart'
import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import type { Star, CartesianCanvasSurface } from '#ui/types/types/dither-kit'
import { startCartesianLoop } from '#ui/lib/cartesian-canvas'

export function CartesianCanvas() {
  const ctx = useChart()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bloomRef = useRef<HTMLCanvasElement>(null)

  const { width, height } = ctx.plot
  const { cols, rows } = backingSize(width, height)
  const { ready, configKeys, bands, y, dataLength } = ctx

  const targets = useMemo(() => {
    const out: Record<string, CartesianCanvasSurface> = {}
    if (!ready) return out
    const h = height || 1
    for (const key of configKeys) {
      const band = bands[key]
      if (!band) continue
      const top = band.map((b) => (y(b[1]) / h) * (rows - 1))
      const floor = band.map((b) => (y(b[0]) / h) * (rows - 1))
      out[key] = { top: resample(top, cols), floor: resample(floor, cols) }
    }
    return out
  }, [ready, configKeys, bands, y, height, rows, cols])

  const stars = useMemo(() => {
    const out: Star[] = []
    const per = Math.max(4, Math.round(cols / 14))
    configKeys.forEach((key, k) => {
      for (let i = 0; i < per; i++) {
        const seed = i * 67 + 13 + k * 131
        out.push({
          key,
          xi: seed % Math.max(dataLength, 1),
          depth: ((seed * 53 + 7) % 100) / 100,
          phase: (seed * 41) % 360,
        })
      }
    })
    return out
  }, [configKeys, dataLength, cols])

  const stateRef = useRef(ctx)
  const targetsRef = useRef(targets)
  const starsRef = useRef(stars)
  useEffect(() => {
    stateRef.current = ctx
    targetsRef.current = targets
    starsRef.current = stars
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    return startCartesianLoop({
      canvas,
      bloomCanvas: bloomRef.current,
      cols,
      rows,
      state: stateRef,
      targets: targetsRef,
      stars: starsRef,
    })
  }, [cols, rows])

  const bloomActive = ctx.bloomOnHover ? ctx.isMouseInChart || ctx.hovered : true
  const bloom = bloomLayerStyle(ctx.bloom, bloomActive)
  const pos: CSSProperties = {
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
