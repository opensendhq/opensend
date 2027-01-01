import { describe, expect, test } from 'bun:test'
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'

const SCREENS = join(import.meta.dir, '../../../packages/app/components/dashboard')
const WHOLE_VIEW = /(?:^  if \((\w+)\.isError\) \{|\{(\w+)\.isError \? \()/gm
const EMPTIED = /(\w+)\.isError \? \[\] : \1\.data/g
const ASKED_HERE = /const (?:\{[^}]*\}|\w+) = useQuery\(/

const screens = async (): Promise<[string, string][]> => {
  const files = (await readdir(SCREENS)).filter((file) => file.endsWith('.tsx'))
  expect(files.length).toBeGreaterThan(100)
  return Promise.all(
    files.map(async (file): Promise<[string, string]> => [file, await Bun.file(join(SCREENS, file)).text()]),
  )
}

describe('a refresh that fails', () => {
  test('keeps what a screen shows, since a view is replaced only while it has nothing to show', async () => {
    const replaced: string[] = []
    for (const [file, text] of await screens()) {
      if (!ASKED_HERE.test(text)) continue
      for (const [, early, inline] of text.matchAll(WHOLE_VIEW)) replaced.push(`${file}: ${early ?? inline}`)
    }
    expect(replaced).toEqual([])
  })

  test('empties no list that is held, such as the names of the topics', async () => {
    const emptied = (await screens()).flatMap(([file, text]) =>
      [...text.matchAll(EMPTIED)].map(([, query]) => `${file}: ${query}`),
    )
    expect(emptied).toEqual([])
  })
})
