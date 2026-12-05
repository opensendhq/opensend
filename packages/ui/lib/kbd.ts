import { KEY_GLYPHS, MAC_KEY_GLYPHS } from '#ui/constants/kbd'
import { MAC, PC, UNIVERSAL, SPOKEN } from '#ui/constants/ui'
import type { Icon } from '@phosphor-icons/react'

export const keyLabel = (key: string, mac: boolean): string => {
  const k = key.toLowerCase()
  const platform = mac ? MAC : PC
  if (platform[k]) return platform[k]!
  if (UNIVERSAL[k]) return UNIVERSAL[k]!
  if (key.length === 1) return key.toUpperCase()
  return key.charAt(0).toUpperCase() + key.slice(1)
}

export const spokenLabel = (key: string, mac: boolean): string => {
  const k = key.toLowerCase()
  if (k === 'mod' || k === 'meta' || k === 'cmd' || k === 'command') {
    return mac ? 'Command' : 'Control'
  }
  if (k === 'alt' || k === 'option') return mac ? 'Option' : 'Alt'
  return SPOKEN[k] ?? keyLabel(key, mac)
}

export const toTokens = (keys: string | string[]): string[] =>
  (Array.isArray(keys) ? keys : keys.split('+')).map((k) => k.trim()).filter(Boolean)

export const keyGlyph = (key: string, mac: boolean): Icon | undefined => {
  const k = key.toLowerCase()
  return (mac ? MAC_KEY_GLYPHS[k] : undefined) ?? KEY_GLYPHS[k]
}
