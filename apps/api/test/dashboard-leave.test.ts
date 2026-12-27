import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')
const SCREENS = '{app,components,hooks,lib}/**/*.{ts,tsx}'
const SIGN_OUT = 'lib/sign-out'
const EMPTIED = 'queryClient.clear()'
const TIMEOUT_MS = 30_000

const SCRIPT = `
import { QueryClient, QueryObserver } from '@tanstack/react-query'
import { dashboardEntered, dashboardForgotten } from '@/lib/dashboard-leave'

const asked = []
const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
const watched = (name) =>
  new QueryObserver(client, {
    queryKey: [name],
    queryFn: async () => {
      asked.push(name)
      return name
    },
  }).subscribe(() => undefined)

client.setQueryData(['the page before'], 'a list of emails')
const closed = watched('the page on screen')
await client.getMutationCache().build(client, { mutationFn: async () => 'made' }).execute(undefined)
closed()
watched('the ways to sign in')
await Bun.sleep(5)
const held = () => client.getQueryCache().getAll().map(({ queryKey }) => queryKey[0])
dashboardForgotten(client)
await Bun.sleep(5)
const kept = held()
const changes = client.getMutationCache().getAll().length
globalThis.document = { cookie: '' }
dashboardEntered(client)
await Bun.sleep(5)
console.log(JSON.stringify({ asked, kept, changes, entered: held() }))
process.exit(0)
`

describe('leaving the dashboard', () => {
  test(
    'the sign-in page forgets what the dashboard held, and what it asked itself once somebody goes in',
    () => {
      const run = Bun.spawnSync(['bun', '-e', SCRIPT], { cwd: PRODUCT_CODE, stderr: 'pipe' })
      if (run.exitCode !== 0) throw new Error(run.stderr.toString())
      expect(JSON.parse(run.stdout.toString())).toEqual({
        asked: ['the page on screen', 'the ways to sign in'],
        kept: ['the ways to sign in'],
        changes: 0,
        entered: [],
      })
    },
    TIMEOUT_MS,
  )

  test('no way out empties the data under a screen, which would ask once more without a session', async () => {
    const wrong: string[] = []
    for await (const file of new Bun.Glob(SCREENS).scan(PRODUCT_CODE)) {
      const text = await Bun.file(join(PRODUCT_CODE, file)).text()
      if (text.includes(SIGN_OUT) && text.includes(EMPTIED)) wrong.push(file)
    }
    expect(wrong).toEqual(['hooks/use-dashboard-sign-in.ts'])
  })
})
