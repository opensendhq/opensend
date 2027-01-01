import { beforeAll, describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const PRODUCT_CODE = join(REPO, 'packages/app')
const RENDERER = join(REPO, 'apps/web/node_modules/react-dom/server.browser.js')
const TIMEOUT_MS = 60_000
const SCENES_AT_LEAST = 60

const SCRIPT = `
import { DOCS_SCENE_PICTURES } from '@/constants/docs-scene-pictures'
import { TooltipProvider } from '@repo/ui/components/tooltip'
import { createElement, Suspense } from 'react'
import { MemoryRouter } from 'react-router'
import { renderToReadableStream } from ${JSON.stringify(RENDERER)}
const drawn = async ([scene, Picture]) => {
  const problems = []
  const view = createElement(Suspense, { fallback: 'waiting' }, createElement(Picture, { scene, mark: null, step: 1 }))
  const stream = await renderToReadableStream(
    createElement(MemoryRouter, null, createElement(TooltipProvider, null, view)),
    { progressiveChunkSize: Infinity, onError: (error) => void problems.push(String(error?.message ?? error)) },
  )
  await stream.allReady
  const html = await new Response(stream).text()
  return { scene, problems, letters: html.length }
}
const figures = []
for (const entry of Object.entries(DOCS_SCENE_PICTURES)) figures.push(await drawn(entry))
process.stdout.write(JSON.stringify(figures))
process.exit(0)
`

interface Figure {
  scene: string
  problems: string[]
  letters: number
}

let figures: Figure[]

beforeAll(async () => {
  const run = Bun.spawn(['bun', '-e', SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', SSR: '1' },
    stdout: 'pipe',
    stderr: 'pipe',
    timeout: TIMEOUT_MS,
  })
  const [printed, problems] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
  ])
  if ((await run.exited) !== 0) throw new Error(problems)
  figures = JSON.parse(printed)
}, TIMEOUT_MS)

describe('a figure of the docs', () => {
  test('is drawn with nobody signed in and no API to ask, or its whole page breaks', () => {
    expect(figures.length).toBeGreaterThanOrEqual(SCENES_AT_LEAST)
    expect(figures.filter((figure) => figure.problems.length > 0)).toEqual([])
  })

  test('is in the page as it is built', () => {
    expect(figures.filter((figure) => figure.letters < 500)).toEqual([])
  })
})
