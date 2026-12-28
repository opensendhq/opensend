export interface CliPageStep {
  label: string
  command: string
}

export interface CliPageCopy {
  title: string
  heading: string
  line: string
  next: string
  steps: CliPageStep[]
}
