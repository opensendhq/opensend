import { keyedMessage } from '#client/lib/query-errors'

export class ShownError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ShownError'
  }
}

export const shownMessage = (error: unknown, fallback: () => string): string =>
  keyedMessage(error) ?? (error instanceof ShownError ? error.message : fallback())
