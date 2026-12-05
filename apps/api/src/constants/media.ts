import type { ImageContainer } from '#api/types/types/images'
import { IMAGE_CONTAINERS } from '#api/constants/images'

export const ALWAYS_ALPHA_CONTAINERS: ReadonlySet<ImageContainer> = new Set([
  IMAGE_CONTAINERS.SVG,
])

export const SVG_SNIFF_BYTES: number = 4096

export const SVG_ROOT_PATTERN: RegExp = /<svg[\s>/]/i

export const PNG_ALPHA_COLOR_TYPES: ReadonlySet<number> = new Set([4, 6])

export const PNG_TRANSPARENCY_CHUNK: string = 'tRNS'

export const PNG_PIXEL_DATA_CHUNKS: ReadonlySet<string> = new Set(['IDAT', 'IEND'])

export const PNG_MAGIC: string = '\u0089PNG'

export const WEBP_RIFF: string = 'RIFF'

export const WEBP_FORM: string = 'WEBP'

export const WEBP_EXTENDED_CHUNK: string = 'VP8X'

export const WEBP_LOSSLESS_CHUNK: string = 'VP8L'

export const WEBP_LOSSY_CHUNK: string = 'VP8 '

export const WEBP_ALPHA_FLAG: number = 0x10

export const WEBP_ANIMATION_FLAG: number = 0x02

export const WEBP_LOSSLESS_SIGNATURE: number = 0x2f

export const WEBP_DIMENSION_MASK: number = 0x3fff

export const JPEG_MARKER_PREFIX: number = 0xff

export const JPEG_FRAME_MARKERS: ReadonlySet<number> = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
])

export const JPEG_STANDALONE_MARKERS: ReadonlySet<number> = new Set([
  0x01, 0xd0, 0xd1, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9,
])

export const JPEG_APP1_MARKER: number = 0xe1

export const JPEG_SCAN_MARKER: number = 0xda

export const EXIF_SEGMENT_HEADER: string = 'Exif\u0000\u0000'

export const EXIF_LITTLE_ENDIAN: string = 'II'

export const EXIF_ORIENTATION_TAG: number = 0x0112

export const EXIF_UPRIGHT: number = 1

export const EXIF_ORIENTATION_MAX: number = 8

export const EXIF_QUARTER_TURNS: ReadonlySet<number> = new Set([5, 6, 7, 8])

export const HEIF_FTYP_BOX: string = 'ftyp'

export const HEIF_BRANDS: ReadonlySet<string> = new Set([
  'heic',
  'heix',
  'hevc',
  'hevx',
  'heim',
  'heis',
  'hevm',
  'hevs',
  'mif1',
  'msf1',
])

export const GIF_MAGIC: string = 'GIF8'

export const GIF_COLOUR_TABLE_FLAG: number = 0x80

export const GIF_COLOUR_TABLE_SIZE_MASK: number = 0x07

export const GIF_EXTENSION_INTRODUCER: number = 0x21

export const GIF_GRAPHIC_CONTROL_LABEL: number = 0xf9

export const GIF_IMAGE_SEPARATOR: number = 0x2c

export const GIF_APPLICATION_LABEL: number = 0xff

export const GIF_LOOP_EXTENSIONS: ReadonlySet<string> = new Set(['NETSCAPE2.0', 'ANIMEXTS1.0'])
