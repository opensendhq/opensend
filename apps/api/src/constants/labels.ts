import type { LabelInks, LabelGradients } from '#api/types/interfaces/labels'

export const LABEL_INKS: LabelInks = {
  LIGHT: '#FFFFFF',
  DARK: '#18181B',
}

export const LABEL_GRADIENT_PREFIX: string = 'gradient:'

export const LABEL_GRADIENTS: LabelGradients = {
  sunset: { from: '#F97316', to: '#EC4899', solid: '#F25E58', ink: LABEL_INKS.DARK },
  ember: { from: '#EF4444', to: '#F59E0B', solid: '#F27128', ink: LABEL_INKS.DARK },
  meadow: { from: '#84CC16', to: '#10B981', solid: '#4AC24C', ink: LABEL_INKS.DARK },
  lagoon: { from: '#14B8A6', to: '#0EA5E9', solid: '#11AEC8', ink: LABEL_INKS.DARK },
  aurora: { from: '#22D3EE', to: '#8B5CF6', solid: '#5698F2', ink: LABEL_INKS.DARK },
  berry: { from: '#8B5CF6', to: '#EC4899', solid: '#BC52C8', ink: LABEL_INKS.DARK },
  midnight: { from: '#475569', to: '#6366F1', solid: '#555EAD', ink: LABEL_INKS.LIGHT },
}

export const LABEL_HEX_PATTERN: RegExp = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
