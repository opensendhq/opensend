export interface GifFrame {
  left: number
  top: number
  width: number
  height: number
  pixels: Uint8Array
  delay: number
}

export interface GifImage {
  width: number
  height: number
  palette: number[][]
  transparent: number
  frames: GifFrame[]
}

export interface BrandDotsLook {
  palette: number[][]
}
