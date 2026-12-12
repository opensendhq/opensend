import { describe, expect, test } from 'bun:test'
import { Glob } from 'bun'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/app')
const SCENES = readFileSync(resolve(APP, 'constants/docs-scenes.ts'), 'utf8')
const MARKS_BLOCK = /DOCS_SCENE_MARKS: DocsSceneMarks = \{([^}]*)\}/
const QUOTED_VALUE = /: '([^']+)'/g

const marks = [...(MARKS_BLOCK.exec(SCENES)?.[1] ?? '').matchAll(QUOTED_VALUE)].map(
  ([, value]) => value ?? '',
)

const DOCS_COMPONENTS = 'components/docs/'

const anchored = (text: string, mark: string): boolean =>
  text.includes(`data-demo="${mark}"`) || text.includes(`demo: '${mark}'`)

const screens = async (): Promise<string[]> => {
  const texts: string[] = []
  for await (const file of new Glob('{components,constants}/**/*.{ts,tsx}').scan(APP)) {
    if (!file.startsWith(DOCS_COMPONENTS)) texts.push(readFileSync(resolve(APP, file), 'utf8'))
  }
  return texts
}

describe('the walkthroughs of the docs', () => {
  test('every control a walkthrough points at is still on a screen of the dashboard', async () => {
    expect(marks.length).toBeGreaterThan(0)
    const texts = await screens()
    const missing = marks.filter((mark) => !texts.some((text) => anchored(text, mark)))
    expect(missing).toEqual([])
  })

  test('the marks are read from the set the walkthroughs use', () => {
    expect(marks).toContain('add-domain')
    expect(new Set(marks).size).toBe(marks.length)
  })
})
