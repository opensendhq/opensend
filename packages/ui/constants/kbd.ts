import {
  ArrowDown,
  ArrowElbowDownLeft,
  ArrowFatUp,
  ArrowLeft,
  ArrowLineRight,
  ArrowRight,
  ArrowUp,
  Backspace,
  Command,
  Control,
  Option,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'

export const MAC_KEY_GLYPHS: Record<string, Icon> = {
  mod: Command,
  meta: Command,
  cmd: Command,
  command: Command,
  ctrl: Control,
  control: Control,
  alt: Option,
  option: Option,
  shift: ArrowFatUp,
}

export const KEY_GLYPHS: Record<string, Icon> = {
  enter: ArrowElbowDownLeft,
  return: ArrowElbowDownLeft,
  backspace: Backspace,
  tab: ArrowLineRight,
  up: ArrowUp,
  arrowup: ArrowUp,
  down: ArrowDown,
  arrowdown: ArrowDown,
  left: ArrowLeft,
  arrowleft: ArrowLeft,
  right: ArrowRight,
  arrowright: ArrowRight,
}

export const KBD_CHORD_JOINER: string = '+'

export const KBD_SEQUENCE_JOINER: string = 'then'

export const ESCAPE_CLOSE_KEYS: string[] = ['esc']

export const ESCAPE_CLOSE_SHORTCUT: string = 'Escape'
