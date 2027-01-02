import {
  HEADLESS_BROWSER_BLANK,
  HEADLESS_BROWSER_ENV,
  HEADLESS_BROWSER_FLAGS,
  HEADLESS_BROWSER_PATHS,
  HEADLESS_BROWSER_PROFILE_FLAG,
  HEADLESS_BROWSER_PROFILE_PREFIX,
  HEADLESS_BROWSER_SHOT,
  HEADLESS_BROWSER_SHOT_TURNS,
  HEADLESS_BROWSER_SOCKET,
  HEADLESS_BROWSER_WALK,
} from '@/constants/scripts'
import type {
  HeadlessBrowser,
  HeadlessBrowserReply,
  HeadlessBrowserValue,
} from '@/types/interfaces/scripts'
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export const pageValue = async (browser: HeadlessBrowser, expression: string): Promise<unknown> => {
  const reply = await browser.send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  })
  return (reply.result as HeadlessBrowserValue | undefined)?.value
}

export const pageWalked = async (browser: HeadlessBrowser): Promise<void> => {
  await pageValue(browser, HEADLESS_BROWSER_WALK)
}

export const steadyShot = async (
  browser: HeadlessBrowser,
  options: Record<string, unknown>,
): Promise<string> => {
  const taken = new Set<string>()

  while (taken.size < HEADLESS_BROWSER_SHOT_TURNS) {
    const shot = String((await browser.send(HEADLESS_BROWSER_SHOT, options)).data)
    if (taken.has(shot)) return shot
    taken.add(shot)
  }

  throw new Error(
    `A picture came out different each of the ${HEADLESS_BROWSER_SHOT_TURNS} times it was taken. Is something on the page still moving?`,
  )
}

export const openHeadlessBrowser = async (): Promise<HeadlessBrowser> => {
  const candidates = [process.env[HEADLESS_BROWSER_ENV] ?? '', ...HEADLESS_BROWSER_PATHS]
  const executable = candidates.find((candidate) => candidate !== '' && existsSync(candidate))

  if (!executable) {
    throw new Error(
      `No Chrome was found. Set ${HEADLESS_BROWSER_ENV} to its program, or install it at one of: ${HEADLESS_BROWSER_PATHS.join(', ')}`,
    )
  }

  const profile = mkdtempSync(join(tmpdir(), HEADLESS_BROWSER_PROFILE_PREFIX))
  const child = spawn(executable, [
    ...HEADLESS_BROWSER_FLAGS,
    `${HEADLESS_BROWSER_PROFILE_FLAG}${profile}`,
    HEADLESS_BROWSER_BLANK,
  ])
  const address = await new Promise<string>((resolve, reject) => {
    child.stderr.on('data', (chunk) => {
      const found = HEADLESS_BROWSER_SOCKET.exec(String(chunk))
      if (found?.[1]) resolve(found[1])
    })
    child.on('exit', (code) => reject(new Error(`The browser stopped with code ${code}`)))
  })
  const socket = new WebSocket(address)
  await new Promise((resolve) => socket.addEventListener('open', resolve))

  const pending = new Map<number, (reply: HeadlessBrowserReply) => void>()
  let last = 0

  socket.addEventListener('message', (event) => {
    const reply: HeadlessBrowserReply = JSON.parse(String(event.data))
    if (reply.id === undefined) return
    pending.get(reply.id)?.(reply)
    pending.delete(reply.id)
  })

  const call = (
    method: string,
    params: Record<string, unknown> = {},
    sessionId?: string,
  ): Promise<Record<string, unknown>> =>
    new Promise((resolve, reject) => {
      last += 1
      pending.set(last, (reply) =>
        reply.error
          ? reject(new Error(`${method}: ${reply.error.message}`))
          : resolve(reply.result ?? {}),
      )
      socket.send(JSON.stringify({ id: last, method, params, sessionId }))
    })

  const target = await call('Target.createTarget', { url: HEADLESS_BROWSER_BLANK })
  const attached = await call('Target.attachToTarget', { targetId: target.targetId, flatten: true })
  const session = String(attached.sessionId)

  return {
    send: (method, params) => call(method, params, session),
    close: () => {
      socket.close()
      child.kill()
      rmSync(profile, { recursive: true, force: true })
    },
  }
}
