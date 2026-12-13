import {
  SDK_PUBLISHED_COMMAND,
  SDK_PUBLISHED_IDS,
  SDK_PUBLISHED_NAMES,
  SDK_PUBLISHED_VERSIONS,
} from '#api/constants/sdk-published'
import { valuesOf } from '#api/constants/sets'
import {
  sdkPublishedPath,
  sdkPublishedRecorded,
  sdkPublishedState,
  sdkShipped,
} from '#api/testing/sdk-published'
import type { SdkPublished } from '#api/types/types/sdk-languages'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const languages = valuesOf(SDK_PUBLISHED_IDS)
const given = process.argv.slice(2)
const language = languages.find((name) => given.length === 1 && name === given[0])
if (!language) {
  console.error(
    `Name the one SDK that went out: ${SDK_PUBLISHED_COMMAND} ${languages.join(' or ')}. Each run records the files of that SDK and keeps the others.`,
  )
  process.exit(1)
}

const released = sdkPublishedState(import.meta.dir)[language].released
const version = SDK_PUBLISHED_VERSIONS[language]
const name = SDK_PUBLISHED_NAMES[language]
if (released === null) {
  console.error(
    `The ${name} has no changelog entry with published set, so nothing of it is out to record. Record it once its registry serves the version and its entry carries published.`,
  )
  process.exit(1)
}
if (released !== version) {
  console.error(
    `The code of the ${name} is at ${version} and the newest version its changelog marks published is ${released}. Its files are recorded as they are now, so record on the commit that was released.`,
  )
  process.exit(1)
}

const shipped = sdkShipped(language)
const recorded = sdkPublishedRecorded()
const next: SdkPublished = {}
for (const name of languages) {
  const entry =
    name === language
      ? { version, digest: shipped.digest, files: shipped.files.length }
      : recorded[name]
  if (entry) next[name] = entry
}

const path = sdkPublishedPath()
mkdirSync(dirname(path), { recursive: true })
writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`)
console.log(
  `published: the ${name} ${version} recorded with its ${shipped.files.length} files. From here on a change to one of them needs a new version.`,
)
