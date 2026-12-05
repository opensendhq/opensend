export interface DesignSystemFieldsColor {
  value: string
  label: string
  disabled?: boolean
}

export interface DesignSystemFieldsScrub {
  id: string
  label: string
  min?: number
  keywords?: readonly string[]
}
