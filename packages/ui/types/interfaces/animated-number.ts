import type { ReactNode } from 'react'

export interface AnimatedNumberProps {
  value: ReactNode
  spoken?: boolean
  className?: string
}

export interface AnimatedNumberTextProps {
  text: string
  spoken: boolean
  className?: string
}

export interface TextNumber {
  text: string
  value: number
  scale: number
  decimals: number
}

export interface TextNumbers {
  words: string[]
  numbers: TextNumber[]
}
