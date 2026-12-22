import { describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DASHBOARD_DOCS_STACKS } from '#api/constants/dashboard-docs-stacks'
import { SDK_PATHS } from '#api/constants/sdk-paths'
import { webhookSignature } from '#api/lib/dashboard/webhook-delivery'
import { docsEventRun } from '#api/testing/docs-world'
import { sdkWorldServer } from '#api/testing/sdk-world'
import { JAVASCRIPT_PROJECTS } from '#api-test/stacks/projects-javascript'
import { OTHER_PROJECTS } from '#api-test/stacks/projects-others'
import type { StackProject, StackRun } from '#api-test/stacks/types'

const HERE = dirname(fileURLToPath(import.meta.url))
const SAMPLES = resolve(HERE, 'docs/stacks')
const PROJECTS: Record<string, StackProject> = { ...JAVASCRIPT_PROJECTS, ...OTHER_PROJECTS }
const ASKED = (process.env.STACKS ?? '').split(',').filter(Boolean)
const KEPT = process.env.STACKS_FOLDER
const READY_MS = 60_000
const STEP_MS = 100
const GRACE_MS = 3000
const STARTING = 503
const PASTED = 'printed'

const freePort = (): number => {
  const server = Bun.serve({ port: 0, hostname: '127.0.0.1', fetch: () => new Response() })
  const { port } = server
  server.stop(true)
  return port ?? 0
}

const environment = (run: Pick<StackRun, 'api' | 'port'>, more: Record<string, string>): Record<string, string> => {
  const { OPENSEND_API_KEY: _key, WEBHOOK_SECRET: _secret, NODE_ENV: _mode, ...inherited } = process.env
  return {
    ...(inherited as Record<string, string>),
    OPENSEND_API_URL: run.api,
    PORT: String(run.port),
    CI: '1',
    NEXT_TELEMETRY_DISABLED: '1',
    NUXT_TELEMETRY_DISABLED: '1',
    ASTRO_TELEMETRY_DISABLED: '1',
    WRANGLER_SEND_METRICS: 'false',
    ...more,
  }
}

const write = (folder: string, files: Record<string, string>): void => {
  for (const [path, text] of Object.entries(files)) {
    const file = join(folder, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, text)
  }
}

const listens = (port: number): Promise<boolean> =>
  fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(READY_MS) }).then(
    (answer) => answer.status !== STARTING,
    () => false,
  )

const until = async (ready: () => Promise<boolean>, over: () => string | null): Promise<void> => {
  const end = Date.now() + READY_MS
  while (Date.now() < end) {
    const dead = over()
    if (dead !== null) throw new Error(`the app stopped: ${dead}`)
    if (await ready()) return
    await Bun.sleep(STEP_MS)
  }
  throw new Error('the app did not answer in time')
}

const ended = async (app: Bun.Subprocess<'ignore', 'pipe', 'pipe'>): Promise<void> => {
  for (const signal of ['SIGTERM', 'SIGKILL'] as NodeJS.Signals[]) {
    try {
      process.kill(-app.pid, signal)
    } catch {
      return
    }
    await Promise.race([app.exited, Bun.sleep(GRACE_MS)])
  }
}

const { posts, secret } = await docsEventRun()
const delivered = posts.find((post) => JSON.parse(post.body).type === 'email.bounced') ?? posts[0]

const runs = DASHBOARD_DOCS_STACKS.filter((stack) => ASKED.length === 0 || ASKED.includes(stack.id))

describe('the printed code of every stack guide', () => {
  test('every stack has a project and every file is there', () => {
    expect(DASHBOARD_DOCS_STACKS.map((stack) => stack.id).toSorted()).toEqual(Object.keys(PROJECTS).toSorted())
    const missing = DASHBOARD_DOCS_STACKS.flatMap((stack) => stack.files).filter(
      (file) => !existsSync(join(SAMPLES, file.source)),
    )
    expect(missing).toEqual([])
  })

  for (const stack of runs) {
    const project = PROJECTS[stack.id]
    const absent = (project?.tools ?? []).filter((tool) => !Bun.which(tool))
    test.concurrent.skipIf(!project || absent.length > 0)(
      `${stack.name} (${stack.id})${absent.length > 0 ? `, skipped: no ${absent.join(', ')} here` : ''}`,
      async () => {
        if (!project) return
        const folder = KEPT ? join(KEPT, stack.id) : mkdtempSync(join(tmpdir(), `stack-${stack.id}-`))
        const world = sdkWorldServer()
        const { key } = (await (
          await fetch(`${world.url}${SDK_PATHS.WORLD}`, { method: 'POST', body: '{}' })
        ).json()) as { key: string }
        const port = freePort()
        const shell: StackRun['shell'] = async (command, more = {}) => {
          const child = Bun.spawn(command, {
            cwd: folder,
            env: environment({ api: world.url, port }, more),
            stdin: 'ignore',
            stdout: 'pipe',
            stderr: 'pipe',
          })
          const [out, err, exit] = await Promise.all([
            new Response(child.stdout).text(),
            new Response(child.stderr).text(),
            child.exited,
          ])
          if (exit !== 0) {
            throw new Error(`${command.join(' ').slice(0, 200)} ended with ${exit}\n${out.slice(-3000)}\n${err.slice(-3000)}`)
          }
          return out
        }
        const run: StackRun = {
          folder,
          port,
          api: world.url,
          key,
          secret,
          body: delivered?.body ?? '',
          sign: (body, at = Date.now()) => webhookSignature(secret, body, at),
          ask: async (path) =>
            (await (
              await fetch(`${world.url}${path}`, { headers: { authorization: `Bearer ${key}` } })
            ).json()) as Record<string, any>,
          shell,
        }
        const printed = Object.fromEntries(
          stack.files.map((file) => {
            const code = readFileSync(join(SAMPLES, file.source), 'utf8')
            return [file.path, project.rewrite ? project.rewrite(file.path, code, run) : code]
          }),
        )
        let said = ''
        const serving = async (
          command: string[],
          more: Record<string, string>,
          check: (run: StackRun) => Promise<void>,
        ): Promise<void> => {
          said = ''
          const app = Bun.spawn(command, {
            cwd: folder,
            env: environment(run, more),
            detached: true,
            stdin: 'ignore',
            stdout: 'pipe',
            stderr: 'pipe',
          })
          const listen = async (stream: ReadableStream<Uint8Array>): Promise<void> => {
            const decoder = new TextDecoder()
            for await (const chunk of stream) said += decoder.decode(chunk)
          }
          void listen(app.stdout)
          void listen(app.stderr)
          const { ready } = project
          try {
            await until(
              ready ? async () => said.includes(ready) : () => listens(port),
              () => (app.exitCode === null ? null : said.slice(-4000)),
            )
            await check(run)
          } finally {
            await ended(app)
          }
        }
        try {
          const installed = join(folder, '.installed')
          const placed = Object.fromEntries(
            Object.entries(printed).map(([path, text]) => [
              project.pasted?.includes(path) ? join(PASTED, path) : path,
              text,
            ]),
          )
          mkdirSync(folder, { recursive: true })
          if (!existsSync(installed)) {
            write(folder, project.scaffold)
            for (const command of project.install ?? []) await shell(command)
            writeFileSync(installed, '')
          }
          write(folder, project.scaffold)
          write(folder, placed)
          const keys = project.keys?.(run) ?? {}
          write(folder, keys)
          await project.prepare?.(run)
          if (project.start) {
            await serving(project.start(run), project.env?.(run) ?? {}, project.check)
          } else {
            await project.check(run)
          }
          if (project.built) {
            for (const path of Object.keys(keys)) rmSync(join(folder, path))
            const given = project.built.asked ? project.built.env(run) : {}
            for (const command of project.built.commands) await shell(command, given)
            await serving(project.built.start(run), project.built.env(run), project.built.check)
          }
        } catch (error) {
          throw new Error(
            `${stack.id}: ${error instanceof Error ? error.message : String(error)}\n${said.slice(-3000)}`,
            { cause: error },
          )
        } finally {
          world.stop()
          if (!KEPT) rmSync(folder, { recursive: true, force: true })
        }
      },
    )
  }
})
