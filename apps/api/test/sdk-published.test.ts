import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { SDK_LANGUAGE_IDS } from '#api/constants/sdk-languages'
import {
  SDK_PUBLISHED_COMMAND,
  SDK_PUBLISHED_IDS,
  SDK_PUBLISHED_SHIPPED,
  SDK_PUBLISHED_VERSIONS,
} from '#api/constants/sdk-published'
import { valuesOf } from '#api/constants/sets'
import {
  sdkPublishedRecorded,
  sdkPublishedState,
  sdkShipped,
  sdkShippedUnder,
} from '#api/testing/sdk-published'
import { minorRaised } from '#api/testing/surface'

const languages = valuesOf(SDK_PUBLISHED_IDS)
const recorded = sdkPublishedRecorded()

const folderOf = (files: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), 'sdk-published-'))
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
  return root
}

describe('an SDK in another language, once it is published', () => {
  test(`every version a changelog marks published has its files recorded: ${SDK_PUBLISHED_COMMAND} <language>`, () => {
    const state = sdkPublishedState(import.meta.dir)
    for (const language of languages) {
      expect({ language, recorded: recorded[language]?.version ?? null }).toEqual({
        language,
        recorded: state[language].released,
      })
    }
  })

  test('ships the files it was published with: a change to one of them raises its version, with a changelog entry that has no published', () => {
    for (const language of languages) {
      const entry = recorded[language]
      if (!entry) continue
      const version = SDK_PUBLISHED_VERSIONS[language]
      const shipped = sdkShipped(language)
      if (version === entry.version) {
        expect({
          language,
          version,
          files: shipped.files.length,
          unchanged: shipped.digest === entry.digest,
        }).toEqual({ language, version, files: entry.files, unchanged: true })
        continue
      }
      expect({ language, version, raised: minorRaised(entry.version, version) }).toEqual({
        language,
        version,
        raised: true,
      })
    }
  })

  test('the files counted are the ones a reader installs: the code, the manifest, the README and the licence', () => {
    for (const language of languages) {
      const files = sdkShipped(language).files
      expect({ language, readme: files.includes('README.md'), licence: files.includes('LICENSE') }).toEqual({
        language,
        readme: true,
        licence: true,
      })
      expect(files.length).toBeGreaterThan(8)
      expect(files.filter((file) => /(^|\/)(tests?|testdata)\/|_test\./.test(file))).toEqual([])
    }
  })

  test('one changed byte, one new file or one renamed file changes what is recorded, and a test does not', () => {
    const files = {
      'go.mod': 'module example\n',
      'README.md': 'Read me\n',
      LICENSE: 'MIT\n',
      'client.go': 'package example\n',
      'client_test.go': 'package example\n',
      'testdata/e2e/main.go': 'package main\n',
    }
    const digestOf = (changed: Record<string, string>): string => {
      const root = folderOf(changed)
      try {
        return sdkShippedUnder(root, SDK_PUBLISHED_SHIPPED[SDK_LANGUAGE_IDS.GO]).digest
      } finally {
        rmSync(root, { recursive: true, force: true })
      }
    }
    const { 'client.go': client, ...rest } = files
    const first = digestOf(files)
    expect(digestOf(files)).toBe(first)
    expect(digestOf({ ...files, 'client.go': 'package example \n' })).not.toBe(first)
    expect(digestOf({ ...files, 'error.go': 'package example\n' })).not.toBe(first)
    expect(digestOf({ ...rest, 'renamed.go': client })).not.toBe(first)
    expect(digestOf({ ...files, 'client_test.go': 'package other\n' })).toBe(first)
    expect(digestOf({ ...files, 'testdata/e2e/main.go': 'package other\n' })).toBe(first)
    expect(digestOf({ ...files, 'notes.txt': 'not shipped\n' })).toBe(first)
  })
})
