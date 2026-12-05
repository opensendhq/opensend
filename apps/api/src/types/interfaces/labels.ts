export interface LabelInks {
  LIGHT: '#FFFFFF'
  DARK: '#18181B'
}

export interface LabelGradient {
  from: string
  to: string
  solid: string
  ink: LabelInks[keyof LabelInks]
}

export interface LabelGradients {
  sunset: LabelGradient
  ember: LabelGradient
  meadow: LabelGradient
  lagoon: LabelGradient
  aurora: LabelGradient
  berry: LabelGradient
  midnight: LabelGradient
}
