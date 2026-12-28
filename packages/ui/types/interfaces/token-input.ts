export interface TokenReading {
  values: string[]
  rest: string
}

export interface TokenInputProps {
  id?: string
  values: readonly string[]
  text: string
  onChange: (values: string[], text: string) => void
  read: (text: string) => TokenReading
  label: string
  placeholder: string
  removeLabel: (value: string) => string
  invalid?: boolean
  describedBy?: string
  disabled?: boolean
  autoFocus?: boolean
  className?: string
}
