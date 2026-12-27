import {
  PIXEL_BAYER,
  PIXEL_BAYER_STEPS,
  PIXEL_CELL,
  PIXEL_DEEP_PROPERTY,
  PIXEL_DRIFT_SALT,
  PIXEL_DRIFT_TURNS,
  PIXEL_END_ANCHORED_X,
  PIXEL_END_ANCHORED_Y,
  PIXEL_FLOOR,
  PIXEL_FRAME_MS,
  PIXEL_GRAIN_SALT,
  PIXEL_GRAIN_SHARE,
  PIXEL_INTRO_DENSITY,
  PIXEL_INTRO_MS,
  PIXEL_INTRO_SALT,
  PIXEL_INTRO_SOFT,
  PIXEL_LOOKS,
  PIXEL_MAX_AREA,
  PIXEL_MAX_RATIO,
  PIXEL_MIN_CELL_PX,
  PIXEL_MODES,
  PIXEL_PATTERNS,
  PIXEL_SAME_SIZE_PX,
  PIXEL_THEME_ATTRIBUTES,
  PIXEL_TONE_ATTRIBUTES,
  PIXEL_TWINKLE_MS,
  PIXEL_TWINKLE_SALT,
  PIXEL_TWINKLE_SHARE,
  PIXEL_WAVE_BOOST,
  PIXEL_WAVE_EVERY_MS,
  PIXEL_WAVE_FIRST_MS,
  PIXEL_WAVE_IDLE,
  PIXEL_WAVE_MS,
  PIXEL_WAVE_REACH,
  PIXEL_WAVE_TILT,
  PIXEL_WAVE_WIDTH,
} from '#ui/constants/pixel'
import { PIXEL_HERO_CELLS, PIXEL_HERO_COLUMN } from '#ui/constants/pixel-hero'
import { pixelAmount, pixelProgressReach } from '#ui/lib/pixel-amount'
import { clampUnit, pixelHash } from '#ui/lib/pixel-noise'
import type {
  PixelFieldHandle,
  PixelFieldOptions,
  PixelGrid,
  PixelLook,
} from '#ui/types/interfaces/pixel'

const bayerAt = (col: number, row: number): number =>
  ((PIXEL_BAYER[((row & 3) << 2) | (col & 3)] ?? 0) + 0.5) / PIXEL_BAYER_STEPS

const grainAt = (
  look: PixelLook,
  col: number,
  row: number,
  seed: number,
  shift: number,
): number => {
  if (look.mode === PIXEL_MODES.DITHER) return bayerAt(col, row)
  if (look.mode === PIXEL_MODES.MOSAIC)
    return pixelHash(col, row, seed + shift * PIXEL_TWINKLE_SALT)
  return (
    bayerAt(col, row) * (1 - PIXEL_GRAIN_SHARE) +
    pixelHash(col, row, seed + PIXEL_GRAIN_SALT) * PIXEL_GRAIN_SHARE
  )
}

const levelOf = (look: PixelLook, amount: number, grain: number): number => {
  if (amount <= PIXEL_FLOOR) return 0
  if (look.mode === PIXEL_MODES.DITHER) return amount > grain ? look.ceiling : 0
  if (look.mode === PIXEL_MODES.STEPPED) {
    const height = amount * look.ceiling
    const step = Math.floor(height)
    return Math.min(look.ceiling, height - step > grain ? step + 1 : step)
  }
  const value = clampUnit(amount * (1 + (grain - 0.5) * 2 * look.spread))
  if (value <= PIXEL_FLOOR) return 0
  return Math.min(look.ceiling, Math.ceil(value * look.ceiling))
}

const cellOf = (options: PixelFieldOptions, width: number): number => {
  if (options.cell !== undefined) return options.cell
  if (options.pattern !== PIXEL_PATTERNS.HERO) return PIXEL_CELL
  return PIXEL_HERO_CELLS.reduce(
    (cell, entry) => (width >= entry.from ? entry.cell : cell),
    PIXEL_CELL,
  )
}

const ratioFor = (width: number, height: number): number => {
  const ratio = window.devicePixelRatio || 1
  if (Number.isInteger(ratio) || width * height * ratio * ratio > PIXEL_MAX_AREA) return 1
  return Math.min(ratio, PIXEL_MAX_RATIO)
}

export const createPixelField = (
  canvas: HTMLCanvasElement,
  options: PixelFieldOptions,
): PixelFieldHandle | null => {
  const context = canvas.getContext('2d')
  if (!context) return null

  const look = PIXEL_LOOKS[options.pattern]
  const loose = look.mode === PIXEL_MODES.MOSAIC
  const drifting = look.mode === PIXEL_MODES.STEPPED
  const grid: PixelGrid = { cols: 0, rows: 0, pitch: 0, left: 0, column: 0, front: 0 }
  const changed: number[][] = Array.from({ length: look.ceiling + 1 }, () => [])
  let cellPx = 0
  let gapPx = 0
  let originX = 0
  let originY = 0
  let color = ''
  let deep = ''
  let amounts = new Float32Array(0)
  let grains = new Float32Array(0)
  let orders = new Float32Array(0)
  let shifts = new Uint8Array(0)
  let turns = new Uint8Array(0)
  let shown = new Uint8Array(0)
  let sizedWidth = 0
  let sizedHeight = 0
  let resizeFrame = 0
  let playFrame = 0
  let turn = 0
  let clock = 0
  let share = clampUnit(options.share ?? 0)
  let progress = options.staged ? 0 : 1
  let wave = PIXEL_WAVE_IDLE
  let halt: (() => void) | null = null

  const staged = (level: number, index: number): number => {
    if (progress >= 1) return level
    const share = (progress * (1 + PIXEL_INTRO_SOFT) - (orders[index] ?? 0)) / PIXEL_INTRO_SOFT
    if (share <= 0) return 0
    return share < 1 ? Math.max(1, Math.ceil(level * share)) : level
  }

  const nearWave = (col: number, row: number): number => {
    if (wave === PIXEL_WAVE_IDLE) return 0
    const along = ((col + 0.5) / grid.cols) * (1 - PIXEL_WAVE_TILT)
    const across = ((row + 0.5) / grid.rows) * PIXEL_WAVE_TILT
    const distance = Math.abs(along + across - wave)
    return distance >= PIXEL_WAVE_WIDTH ? 0 : 1 - distance / PIXEL_WAVE_WIDTH
  }

  const levelAt = (index: number, col: number, row: number): number => {
    const near = nearWave(col, row)
    const amount = amounts[index] ?? 0
    const reach = loose ? 0 : drifting ? near * PIXEL_WAVE_REACH * amount : near * PIXEL_WAVE_REACH
    const base = levelOf(look, clampUnit(amount + reach), grains[index] ?? 0)
    if (!base) return 0
    const level = staged(base, index)
    return loose && near > 0 && level > 0
      ? Math.min(look.alphas.length, level + Math.ceil(PIXEL_WAVE_BOOST * near))
      : level
  }

  const flush = () => {
    changed.forEach((cells, level) => {
      if (level > 0) {
        context.fillStyle = look.deep && level === look.ceiling ? deep : color
        context.globalAlpha = look.alphas[level - 1] ?? 1
      }
      for (const index of cells) {
        const x = originX + (index % grid.cols) * cellPx
        const y = originY + Math.floor(index / grid.cols) * cellPx
        context.clearRect(x, y, cellPx, cellPx)
        if (level > 0) context.fillRect(x, y, cellPx - gapPx, cellPx - gapPx)
      }
      cells.length = 0
    })
    context.globalAlpha = 1
  }

  const mark = (index: number, col: number, row: number) => {
    const level = levelAt(index, col, row)
    if (level === shown[index]) return
    shown[index] = level
    changed[level]?.push(index)
  }

  const paint = () => {
    for (let row = 0; row < grid.rows; row++) {
      for (let col = 0; col < grid.cols; col++) mark(row * grid.cols + col, col, row)
    }
    flush()
  }

  const repaint = () => {
    context.clearRect(0, 0, canvas.width, canvas.height)
    shown.fill(0)
    paint()
  }

  const redraw = (col: number, row: number) => {
    const index = row * grid.cols + col
    amounts[index] = pixelAmount(options.pattern, col, row, grid, options.seed, clock)
    mark(index, col, row)
  }

  const frontOf = (): number => share * (grid.cols + pixelProgressReach(grid))

  const readInk = (): boolean => {
    const style = getComputedStyle(canvas)
    const next = style.color
    const deepest = style.getPropertyValue(PIXEL_DEEP_PROPERTY).trim() || next
    if (next === color && deepest === deep) return false
    color = next
    deep = deepest
    return true
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    const ratio = ratioFor(rect.width, rect.height)
    sizedWidth = rect.width
    sizedHeight = rect.height
    const width = Math.max(1, Math.round(rect.width * ratio))
    const height = Math.max(1, Math.round(rect.height * ratio))

    cellPx = Math.max(PIXEL_MIN_CELL_PX, Math.round(cellOf(options, rect.width) * ratio))
    gapPx = Math.round((options.gap ?? look.gap) * ratio)
    canvas.width = width
    canvas.height = height
    grid.cols = Math.ceil(width / cellPx)
    grid.rows = Math.ceil(height / cellPx)
    grid.pitch = cellPx / ratio
    grid.column = Math.min(rect.width, PIXEL_HERO_COLUMN)
    grid.left = (rect.width - grid.column) / 2
    grid.front = frontOf()
    originX = PIXEL_END_ANCHORED_X.includes(options.pattern) ? width - grid.cols * cellPx : 0
    originY = PIXEL_END_ANCHORED_Y.includes(options.pattern) ? height - grid.rows * cellPx : 0

    const count = grid.cols * grid.rows
    amounts = new Float32Array(count)
    grains = new Float32Array(count)
    orders = new Float32Array(count)
    shifts = new Uint8Array(count)
    turns = new Uint8Array(count)
    shown = new Uint8Array(count)
    for (let row = 0; row < grid.rows; row++) {
      for (let col = 0; col < grid.cols; col++) {
        const index = row * grid.cols + col
        const amount = pixelAmount(options.pattern, col, row, grid, options.seed, clock)
        const noise = pixelHash(col, row, options.seed + PIXEL_INTRO_SALT)
        amounts[index] = amount
        grains[index] = grainAt(look, col, row, options.seed, 0)
        orders[index] = PIXEL_INTRO_DENSITY * (1 - amount) + (1 - PIXEL_INTRO_DENSITY) * noise
        turns[index] = Math.floor(
          pixelHash(col, row, options.seed + PIXEL_DRIFT_SALT) * PIXEL_DRIFT_TURNS,
        )
      }
    }
    readInk()
    repaint()
  }

  const twinkle = () => {
    const count = Math.max(1, Math.round(grid.cols * grid.rows * PIXEL_TWINKLE_SHARE))
    for (let step = 0; step < count; step++) {
      const col = Math.floor(Math.random() * grid.cols)
      const row = Math.floor(Math.random() * grid.rows)
      const index = row * grid.cols + col
      shifts[index] = ((shifts[index] ?? 0) + 1) & 255
      grains[index] = grainAt(look, col, row, options.seed, shifts[index] ?? 0)
      mark(index, col, row)
    }
    flush()
  }

  const drift = () => {
    clock += PIXEL_TWINKLE_MS / 1000
    turn = (turn + 1) % PIXEL_DRIFT_TURNS
    for (let row = 0; row < grid.rows; row++) {
      for (let col = 0; col < grid.cols; col++) {
        if (turns[row * grid.cols + col] === turn) redraw(col, row)
      }
    }
    flush()
  }

  const fill = (next: number) => {
    share = clampUnit(next)
    const before = grid.front
    grid.front = frontOf()
    if (grid.front === before) return
    const first = Math.max(
      0,
      Math.floor(Math.min(before, grid.front) - pixelProgressReach(grid)),
    )
    const last = Math.min(grid.cols, Math.ceil(Math.max(before, grid.front)))
    for (let row = 0; row < grid.rows; row++) {
      for (let col = first; col < last; col++) redraw(col, row)
    }
    flush()
  }

  const isDrawnFor = ({ width, height }: DOMRectReadOnly): boolean =>
    Math.abs(width - sizedWidth) < PIXEL_SAME_SIZE_PX &&
    Math.abs(height - sizedHeight) < PIXEL_SAME_SIZE_PX

  const resizer = new ResizeObserver(([entry]) => {
    if (entry && isDrawnFor(entry.contentRect)) return
    cancelAnimationFrame(resizeFrame)
    resizeFrame = requestAnimationFrame(resize)
  })

  const recolor = () => {
    if (readInk()) repaint()
  }

  const theme = new MutationObserver(recolor)
  const tone = new MutationObserver(recolor)

  resize()
  resizer.observe(canvas)
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: PIXEL_THEME_ATTRIBUTES,
  })
  tone.observe(document.documentElement, {
    attributes: true,
    attributeFilter: PIXEL_TONE_ATTRIBUTES,
    subtree: true,
  })

  const run = (duration: number, step: (along: number) => void, done: () => void) => {
    const started = performance.now()
    let drawn = 0
    const tick = (now: number) => {
      const along = clampUnit((now - started) / duration)
      if (now - drawn >= PIXEL_FRAME_MS || along === 1) {
        drawn = now
        step(along)
        paint()
      }
      if (along < 1) playFrame = requestAnimationFrame(tick)
      else done()
    }
    playFrame = requestAnimationFrame(tick)
  }

  const settle = () => {
    cancelAnimationFrame(playFrame)
    if (progress >= 1 && wave === PIXEL_WAVE_IDLE) return
    progress = 1
    wave = PIXEL_WAVE_IDLE
    paint()
  }

  const sweep = () => {
    if (progress < 1) return
    run(
      PIXEL_WAVE_MS,
      (along) => {
        wave = -PIXEL_WAVE_WIDTH + along * (1 + 2 * PIXEL_WAVE_WIDTH)
      },
      () => {
        wave = PIXEL_WAVE_IDLE
        paint()
      },
    )
  }

  return {
    play: () => {
      if (halt) return halt
      let moving = 0
      let sweeping = 0
      let first = 0
      const idle = () => {
        if (loose || drifting) {
          moving = window.setInterval(drifting ? drift : twinkle, PIXEL_TWINKLE_MS)
        }
        first = window.setTimeout(sweep, PIXEL_WAVE_FIRST_MS)
        sweeping = window.setInterval(sweep, PIXEL_WAVE_EVERY_MS)
      }
      if (progress < 1) {
        run(
          PIXEL_INTRO_MS,
          (along) => {
            progress = 1 - (1 - along) ** 2
          },
          () => {
            progress = 1
            idle()
          },
        )
      } else idle()

      halt = () => {
        clearInterval(moving)
        clearInterval(sweeping)
        clearTimeout(first)
        halt = null
        settle()
      }
      return halt
    },
    settle,
    fill,
    dispose: () => {
      resizer.disconnect()
      theme.disconnect()
      tone.disconnect()
      cancelAnimationFrame(resizeFrame)
      cancelAnimationFrame(playFrame)
    },
  }
}
