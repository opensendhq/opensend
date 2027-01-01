import { describe, expect, test } from 'bun:test'
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'

const SCREENS = join(import.meta.dir, '../../../packages/app/components/dashboard')
const WHOLE_VIEW = /(?:^  if \((\w+)\.isError\) \{|\{(\w+)\.isError \? \()/gm
const ASKED_HERE = /const (?:\{[^}]*\}|\w+) = useQuery\(/

describe('a refresh that fails', () => {
  test('keeps what a screen shows, since a view is replaced only while it has nothing to show', async () => {
    const files = (await readdir(SCREENS)).filter((file) => file.endsWith('.tsx'))
    expect(files.length).toBeGreaterThan(100)
    const replaced: string[] = []
    for (const file of files) {
      const text = await Bun.file(join(SCREENS, file)).text()
      if (!ASKED_HERE.test(text)) continue
      for (const [, early, inline] of text.matchAll(WHOLE_VIEW)) replaced.push(`${file}: ${early ?? inline}`)
    }
    expect(replaced).toEqual([])
  })
})
