import {
  SERVER_KEY_ENTER,
  SERVER_KEY_ERASE,
  SERVER_KEY_INTERRUPT,
  SERVER_LINE_BREAK,
  SERVER_PASSWORD_AGAIN_PROMPT,
  SERVER_PASSWORD_PROMPT,
} from '#server/constants/server'

const hidden = (label: string): Promise<string | null> =>
  new Promise((resolve) => {
    const input = process.stdin
    const typed: string[] = []
    const finish = (value: string | null): void => {
      input.off('data', read)
      input.setRawMode(false)
      input.pause()
      process.stdout.write('\n')
      resolve(value)
    }
    const read = (chunk: string): void => {
      for (const key of chunk) {
        if (SERVER_KEY_ENTER.includes(key)) {
          finish(typed.join(''))
          return
        }
        if (key === SERVER_KEY_INTERRUPT) {
          finish(null)
          return
        }
        if (SERVER_KEY_ERASE.includes(key)) typed.pop()
        else typed.push(key)
      }
    }
    process.stdout.write(label)
    input.setRawMode(true)
    input.setEncoding('utf8')
    input.resume()
    input.on('data', read)
  })

const piped = async (): Promise<string> => {
  const text = await Bun.stdin.text()
  return text.split(SERVER_LINE_BREAK)[0] ?? ''
}

export const readPassword = async (fromInput: boolean): Promise<string | null> => {
  if (fromInput || !process.stdin.isTTY) return piped()
  const first = await hidden(SERVER_PASSWORD_PROMPT)
  if (first === null) return null
  const second = await hidden(SERVER_PASSWORD_AGAIN_PROMPT)
  return second === first ? first : null
}
