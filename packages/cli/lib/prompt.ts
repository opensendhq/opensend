import {
  CLI_END_KEY,
  CLI_ENTER_KEYS,
  CLI_ERASE_KEYS,
  CLI_ESCAPE_END,
  CLI_ESCAPE_KEY,
  CLI_INTERRUPT_KEY,
  CLI_LINE_END,
  CLI_PRINTABLE_FROM,
} from '#cli/constants/cli'
import type { CliKeys } from '#cli/types/interfaces/cli'
import { createInterface } from 'node:readline'

export const asking =
  (input: NodeJS.ReadableStream, output: NodeJS.WritableStream, interrupted: () => void) =>
  (question: string): Promise<string> =>
    new Promise((resolve) => {
      const lines = createInterface({ input, output })
      const answered: string[] = []
      lines.on('SIGINT', interrupted)
      lines.on('close', () => {
        if (answered.length === 0) output.write(CLI_LINE_END)
        resolve(answered[0] ?? '')
      })
      lines.question(question, (answer) => {
        answered.push(answer)
        lines.close()
      })
    })

export const askingSecret =
  (input: CliKeys, output: NodeJS.WritableStream, interrupted: () => void) =>
  (question: string): Promise<string> =>
    new Promise((resolve) => {
      input.setRawMode(true)
      output.write(question)
      input.setEncoding('utf8')
      input.resume()
      let typed = ''
      let escaping = false
      const done = (): void => {
        input.setRawMode(false)
        input.pause()
        input.off('data', heard)
        output.write(CLI_LINE_END)
        resolve(typed)
      }
      const heard = (chunk: string): void => {
        for (const key of chunk) {
          if (key === CLI_INTERRUPT_KEY) {
            input.setRawMode(false)
            input.off('data', heard)
            interrupted()
            return
          }
          if (escaping) {
            escaping = !CLI_ESCAPE_END.test(key)
            continue
          }
          if (key === CLI_ESCAPE_KEY) {
            escaping = true
            continue
          }
          if (CLI_ENTER_KEYS.includes(key) || key === CLI_END_KEY) {
            done()
            return
          }
          if (CLI_ERASE_KEYS.includes(key)) typed = typed.slice(0, -1)
          else if ((key.codePointAt(0) ?? 0) >= CLI_PRINTABLE_FROM) typed = `${typed}${key}`
        }
      }
      input.on('data', heard)
    })
