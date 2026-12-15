declare module 'gifenc' {
  export type GifPalette = number[][]

  export type GifColorFormat = 'rgb565' | 'rgb444' | 'rgba4444'

  export interface GifFrameOptions {
    transparent?: boolean
    transparentIndex?: number
    delay?: number
    palette?: GifPalette | null
    repeat?: number
    colorDepth?: number
    dispose?: number
    first?: boolean
  }

  export interface GifQuantizeOptions {
    format?: GifColorFormat
    oneBitAlpha?: boolean | number
    clearAlpha?: boolean
    clearAlphaThreshold?: number
    clearAlphaColor?: number
  }

  export interface GifEncoderOptions {
    initialCapacity?: number
    auto?: boolean
  }

  export interface GifEncoder {
    writeFrame(index: Uint8Array, width: number, height: number, options?: GifFrameOptions): void
    finish(): void
    bytes(): Uint8Array
    bytesView(): Uint8Array
    reset(): void
  }

  export function GIFEncoder(options?: GifEncoderOptions): GifEncoder

  export function quantize(
    rgba: Uint8Array | Uint8ClampedArray,
    maxColors: number,
    options?: GifQuantizeOptions,
  ): GifPalette

  export function applyPalette(
    rgba: Uint8Array | Uint8ClampedArray,
    palette: GifPalette,
    format?: GifColorFormat,
  ): Uint8Array
}
