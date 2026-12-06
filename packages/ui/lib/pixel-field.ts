import {
  PIXEL_ALPHAS,
  PIXEL_BAYER,
  PIXEL_BAYER_STEPS,
  PIXEL_CLOUD_COLS,
  PIXEL_CLOUD_CUT,
  PIXEL_CLOUD_ROWS,
  PIXEL_EDGE_POWER,
  PIXEL_END_ANCHORED_X,
  PIXEL_END_ANCHORED_Y,
  PIXEL_FLOOR,
  PIXEL_FRAME_DEPTH,
  PIXEL_FRAME_MS,
  PIXEL_HASH_COL,
  PIXEL_HASH_MIX,
  PIXEL_HASH_RANGE,
  PIXEL_HASH_ROW,
  PIXEL_HASH_SEED,
  PIXEL_HERO_CLOUD_BASE,
  PIXEL_HERO_CLOUD_COLS,
  PIXEL_HERO_CLOUD_GAIN,
  PIXEL_HERO_CLOUD_ROWS,
  PIXEL_HERO_EDGE,
  PIXEL_HERO_EDGE_AMOUNT,
  PIXEL_HERO_NARROW_COLS,
  PIXEL_HERO_NARROW_START,
  PIXEL_HERO_POWER,
  PIXEL_HERO_START,
  PIXEL_INTRO_DENSITY,
  PIXEL_INTRO_MS,
  PIXEL_INTRO_SALT,
  PIXEL_INTRO_SOFT,
  PIXEL_LOOKS,
  PIXEL_MAX_RATIO,
  PIXEL_MIN_CELL_PX,
  PIXEL_MODES,
  PIXEL_PATTERNS,
  PIXEL_SCATTER_AMOUNT,
  PIXEL_SCATTER_SHARE,
  PIXEL_STRIP_AMOUNT,
  PIXEL_THEME_ATTRIBUTES,
  PIXEL_TONE_ATTRIBUTES,
  PIXEL_TWINKLE_MS,
  PIXEL_TWINKLE_SALT,
  PIXEL_TWINKLE_SHARE,
  PIXEL_WAVE_BOOST,
  PIXEL_WAVE_REACH,
  PIXEL_WAVE_EVERY_MS,
  PIXEL_WAVE_FIRST_MS,
  PIXEL_WAVE_IDLE,
  PIXEL_WAVE_MS,
  PIXEL_WAVE_TILT,
  PIXEL_WAVE_WIDTH,
} from '#ui/constants/pixel'
import type {
  PixelFieldHandle,
  PixelFieldOptions,
  PixelGrid,
} from '#ui/types/interfaces/pixel'
import type { PixelPattern } from '#ui/types/types/pixel'

const clampUnit = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value)

const easeUnit = (value: number) => value * value * (3 - 2 * value)

export const pixelHash = (col: number, row: number, seed: number) => {
  const mixed =
    Math.imul(col, PIXEL_HASH_COL) ^ Math.imul(row, PIXEL_HASH_ROW) ^ Math.imul(seed, PIXEL_HASH_SEED)
  const stirred = Math.imul(mixed ^ (mixed >>> 13), PIXEL_HASH_MIX)
  return ((stirred ^ (stirred >>> 16)) >>> 0) / PIXEL_HASH_RANGE
}

export const pixelCloud = (x: number, y: number, seed: number) => {
  const col = Math.floor(x)
  const row = Math.floor(y)
  const alongX = easeUnit(x - col)
  const alongY = easeUnit(y - row)
  const topLeft = pixelHash(col, row, seed)
  const topRight = pixelHash(col + 1, row, seed)
  const bottomLeft = pixelHash(col, row + 1, seed)
  const bottomRight = pixelHash(col + 1, row + 1, seed)
  const top = topLeft + (topRight - topLeft) * alongX
  const bottom = bottomLeft + (bottomRight - bottomLeft) * alongX
  return top + (bottom - top) * alongY
}

export const pixelAmount = (
  pattern: PixelPattern,
  col: number,
  row: number,
  grid: PixelGrid,
  seed: number,
): number => {
  const u = (col + 0.5) / grid.cols
  const v = (row + 0.5) / grid.rows

  switch (pattern) {
    case PIXEL_PATTERNS.HERO: {
      const narrow = grid.cols < PIXEL_HERO_NARROW_COLS
      const start = narrow ? PIXEL_HERO_NARROW_START : PIXEL_HERO_START
      const reach = clampUnit((u - start) / (1 - start)) ** PIXEL_HERO_POWER
      const cloud =
        PIXEL_HERO_CLOUD_BASE +
        PIXEL_HERO_CLOUD_GAIN *
          pixelCloud(u * PIXEL_HERO_CLOUD_COLS, v * PIXEL_HERO_CLOUD_ROWS, seed)
      const edge = narrow ? 0 : clampUnit(1 - u / PIXEL_HERO_EDGE) * PIXEL_HERO_EDGE_AMOUNT
      return clampUnit(reach * cloud + edge)
    }
    case PIXEL_PATTERNS.STRIP:
      return PIXEL_STRIP_AMOUNT
    case PIXEL_PATTERNS.FRAME: {
      const depth = Math.min(col, row, grid.cols - 1 - col, grid.rows - 1 - row)
      return clampUnit(1 - depth / PIXEL_FRAME_DEPTH)
    }
    case PIXEL_PATTERNS.EDGE_LEFT:
      return u ** PIXEL_EDGE_POWER
    case PIXEL_PATTERNS.EDGE_RIGHT:
      return (1 - u) ** PIXEL_EDGE_POWER
    case PIXEL_PATTERNS.RISE:
      return v ** PIXEL_EDGE_POWER
    case PIXEL_PATTERNS.FALL:
      return (1 - v) ** PIXEL_EDGE_POWER
    case PIXEL_PATTERNS.SCATTER:
      return pixelHash(col, row, seed + 1) < PIXEL_SCATTER_SHARE ? PIXEL_SCATTER_AMOUNT : 0
    case PIXEL_PATTERNS.CLOUD: {
      const cloud = pixelCloud(u * PIXEL_CLOUD_COLS, v * PIXEL_CLOUD_ROWS, seed)
      return clampUnit((cloud - PIXEL_CLOUD_CUT) / (1 - PIXEL_CLOUD_CUT))
    }
    default:
      return 0
  }
}

export const pixelLevel = (
  pattern: PixelPattern,
  col: number,
  row: number,
  grid: PixelGrid,
  seed: number,
  shift: number,
  lift: number = 0,
): number => {
  const look = PIXEL_LOOKS[pattern]
  const amount = clampUnit(pixelAmount(pattern, col, row, grid, seed) + lift)
  if (amount <= PIXEL_FLOOR) return 0

  if (look.mode === PIXEL_MODES.DITHER) {
    const threshold = ((PIXEL_BAYER[((row & 3) << 2) | (col & 3)] ?? 0) + 0.5) / PIXEL_BAYER_STEPS
    return amount > threshold ? look.ceiling : 0
  }

  const noise = pixelHash(col, row, seed + shift * PIXEL_TWINKLE_SALT)
  const value = clampUnit(amount * (1 + (noise - 0.5) * 2 * look.spread))
  if (value <= PIXEL_FLOOR) return 0
  return Math.min(look.ceiling, Math.ceil(value * look.ceiling))
}

export const createPixelField = (
  canvas: HTMLCanvasElement,
  options: PixelFieldOptions,
): PixelFieldHandle | null => {
  const context = canvas.getContext('2d')
  if (!context) return null

  const look = PIXEL_LOOKS[options.pattern]
  const dithered = look.mode === PIXEL_MODES.DITHER
  const grid: PixelGrid = { cols: 0, rows: 0 }
  let cellPx = 0
  let gapPx = 0
  let originX = 0
  let originY = 0
  let color = ''
  let shifts = new Uint8Array(0)
  let orders = new Float32Array(0)
  let resizeFrame = 0
  let playFrame = 0
  let progress = options.staged ? 0 : 1
  let wave = PIXEL_WAVE_IDLE

  const staged = (level: number, index: number): number => {
    if (progress >= 1) return level
    const shown = (progress * (1 + PIXEL_INTRO_SOFT) - (orders[index] ?? 0)) / PIXEL_INTRO_SOFT
    if (shown <= 0) return 0
    return shown < 1 ? Math.max(1, Math.ceil(level * shown)) : level
  }

  const nearWave = (col: number, row: number): number => {
    if (wave === PIXEL_WAVE_IDLE) return 0
    const along = ((col + 0.5) / grid.cols) * (1 - PIXEL_WAVE_TILT)
    const across = ((row + 0.5) / grid.rows) * PIXEL_WAVE_TILT
    const distance = Math.abs(along + across - wave)
    return distance >= PIXEL_WAVE_WIDTH ? 0 : 1 - distance / PIXEL_WAVE_WIDTH
  }

  const lifted = (level: number, near: number): number =>
    dithered || near === 0
      ? level
      : Math.min(PIXEL_ALPHAS.length, level + Math.ceil(PIXEL_WAVE_BOOST * near))

  const fillCell = (col: number, row: number) => {
    const index = row * grid.cols + col
    const near = nearWave(col, row)
    const base = pixelLevel(
      options.pattern,
      col,
      row,
      grid,
      options.seed,
      shifts[index] ?? 0,
      dithered ? near * PIXEL_WAVE_REACH : 0,
    )
    if (!base) return
    const level = lifted(staged(base, index), near)
    if (!level) return
    context.globalAlpha = PIXEL_ALPHAS[level - 1] ?? 1
    context.fillRect(
      originX + col * cellPx,
      originY + row * cellPx,
      cellPx - gapPx,
      cellPx - gapPx,
    )
  }

  const paint = () => {
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = color
    for (let row = 0; row < grid.rows; row++) {
      for (let col = 0; col < grid.cols; col++) fillCell(col, row)
    }
    context.globalAlpha = 1
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    const ratio = Math.min(window.devicePixelRatio || 1, PIXEL_MAX_RATIO)
    const width = Math.max(1, Math.round(rect.width * ratio))
    const height = Math.max(1, Math.round(rect.height * ratio))

    cellPx = Math.max(PIXEL_MIN_CELL_PX, Math.round(options.cell * ratio))
    gapPx = Math.round(options.gap * ratio)
    canvas.width = width
    canvas.height = height
    grid.cols = Math.ceil(width / cellPx)
    grid.rows = Math.ceil(height / cellPx)
    originX = PIXEL_END_ANCHORED_X.includes(options.pattern) ? width - grid.cols * cellPx : 0
    originY = PIXEL_END_ANCHORED_Y.includes(options.pattern) ? height - grid.rows * cellPx : 0
    shifts = new Uint8Array(grid.cols * grid.rows)
    orders = new Float32Array(grid.cols * grid.rows)
    for (let row = 0; row < grid.rows; row++) {
      for (let col = 0; col < grid.cols; col++) {
        const amount = pixelAmount(options.pattern, col, row, grid, options.seed)
        const noise = pixelHash(col, row, options.seed + PIXEL_INTRO_SALT)
        orders[row * grid.cols + col] =
          PIXEL_INTRO_DENSITY * (1 - amount) + (1 - PIXEL_INTRO_DENSITY) * noise
      }
    }
    color = getComputedStyle(canvas).color
    paint()
  }

  const twinkle = () => {
    const count = Math.max(1, Math.round(grid.cols * grid.rows * PIXEL_TWINKLE_SHARE))
    context.fillStyle = color
    for (let turn = 0; turn < count; turn++) {
      const col = Math.floor(Math.random() * grid.cols)
      const row = Math.floor(Math.random() * grid.rows)
      const index = row * grid.cols + col
      shifts[index] = ((shifts[index] ?? 0) + 1) & 255
      context.clearRect(originX + col * cellPx, originY + row * cellPx, cellPx, cellPx)
      fillCell(col, row)
    }
    context.globalAlpha = 1
  }

  const resizer = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame)
    resizeFrame = requestAnimationFrame(resize)
  })

  const recolor = () => {
    const next = getComputedStyle(canvas).color
    if (next === color) return
    color = next
    paint()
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
      let twinkling = 0
      let sweeping = 0
      let first = 0
      const idle = () => {
        if (!dithered) twinkling = window.setInterval(twinkle, PIXEL_TWINKLE_MS)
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

      return () => {
        clearInterval(twinkling)
        clearInterval(sweeping)
        clearTimeout(first)
        settle()
      }
    },
    settle,
    dispose: () => {
      resizer.disconnect()
      theme.disconnect()
      tone.disconnect()
      cancelAnimationFrame(resizeFrame)
      cancelAnimationFrame(playFrame)
    },
  }
}
