import {
  COLOR_CHANNEL_STARTS,
  COLOR_HEX,
  COLOR_LUMINANCE,
  COLOR_NAMES,
  COLOR_RGB,
  CONTRAST_LARGE_BOLD_PIXELS,
  CONTRAST_LARGE_PIXELS,
  CONTRAST_LEAST,
  CONTRAST_LEAST_LARGE,
  HTML_EMAIL_IMPORTANT,
} from '@/constants/html-email'

const channelsOf = (hex: string): number[] =>
  COLOR_CHANNEL_STARTS.map((at) => Number.parseInt(hex.slice(at, at + 2), 16))

const hexOf = (channels: number[]): string =>
  `#${channels.map((channel) => Math.min(channel, 255).toString(16).padStart(2, '0')).join('')}`

const wholeHex = (digits: string): string | null => {
  const long =
    digits.length < 5
      ? digits
          .split('')
          .map((digit) => digit + digit)
          .join('')
      : digits
  if (long.length !== 6 && long.length !== 8) return null
  return long.length === 8 && long.slice(6).toLowerCase() !== 'ff'
    ? null
    : `#${long.slice(0, 6).toLowerCase()}`
}

export const emailColor = (written: string): string | null => {
  const text = written.trim().replace(HTML_EMAIL_IMPORTANT, '').trim().toLowerCase()
  const named = COLOR_NAMES.get(text)
  if (named) return named
  const hex = COLOR_HEX.exec(text)?.[1]
  if (hex) return wholeHex(hex)
  const rgb = COLOR_RGB.exec(text)
  if (!rgb) return null
  const alpha = rgb[4]
  return alpha !== undefined && Number(alpha) < 1 ? null : hexOf(rgb.slice(1, 4).map(Number))
}

const luminanceOf = (color: string): number =>
  channelsOf(color.slice(1))
    .map((channel) => channel / 255)
    .map((share) => (share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4))
    .reduce((sum, share, index) => sum + share * (COLOR_LUMINANCE[index] ?? 0), 0)

export const emailContrast = (color: string, ground: string): number => {
  const [light = 0, dark = 0] = [luminanceOf(color), luminanceOf(ground)].toSorted((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

export const emailContrastLeast = (size: number, bold: boolean): number =>
  size >= CONTRAST_LARGE_PIXELS || (bold && size >= CONTRAST_LARGE_BOLD_PIXELS)
    ? CONTRAST_LEAST_LARGE
    : CONTRAST_LEAST
