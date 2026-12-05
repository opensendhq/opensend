import type { Log } from '#api/types/interfaces/generals'

export const createLog = (scope: string): Log => {
  const tag = `[${scope}]`
  return {
    warn: (event, detail) => console.warn(tag, event, detail ?? {}),
    error: (event, detail) => console.error(tag, event, detail ?? {}),
  }
}
