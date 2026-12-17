import {
  PRODUCT_LARAVEL_REPOSITORY_URL,
  PRODUCT_MAVEN_ARTIFACT,
  PRODUCT_PACKAGE,
  PRODUCT_PACKAGIST_PACKAGE,
  PRODUCT_PHP_REPOSITORY_URL,
  PRODUCT_SERVER_PACKAGE,
} from '@api/constants/product-config'
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

import {
  RELEASE_ABSENT,
  RELEASE_ASK_TIMEOUT_MS,
  RELEASE_CENTRAL_BUNDLE,
  RELEASE_CENTRAL_FIELD,
  RELEASE_CENTRAL_FILES,
  RELEASE_CENTRAL_SETTLED,
  RELEASE_CENTRAL_STAGE,
  RELEASE_CENTRAL_SUMS,
  RELEASE_CENTRAL_TOP,
  RELEASE_CLI_PACKAGE,
  RELEASE_CRATE_INDEX,
  RELEASE_GEM_ABSENT,
  RELEASE_GIT_ADD,
  RELEASE_GIT_FOLDER,
  RELEASE_GO_REPOSITORY_URL,
  RELEASE_HTTP_CREATED,
  RELEASE_LS_REMOTE_NONE,
  RELEASE_MAVEN_METADATA,
  RELEASE_NPM_ABBREVIATED,
  RELEASE_NUGET_INDEX,
  RELEASE_ONLY,
  RELEASE_PACKAGIST_DOCUMENT,
  RELEASE_PYPI_DOCUMENT,
  RELEASE_ZIP,
  releaseCentralAuthorization,
  releaseCentralRefused,
  releaseCentralStatus,
  releaseCentralUpload,
  releaseGemFile,
  releaseMavenFolder,
  releaseMavenVersion,
  releaseNpmDocument,
  releasePackagistVersion,
  releaseRepositoryCommit,
  releaseRepositoryPush,
  releaseRepositoryTag,
  releaseTagRef,
} from '@/release/constants'
import type {
  ReleaseCentralStatus,
  ReleaseCrateLine,
  ReleaseNpmDocument,
  ReleaseNugetIndex,
  ReleaseOnly,
  ReleasePackagistDocument,
  ReleasePypiDocument,
  ReleaseRepository,
  ReleaseRun,
  ReleaseServed,
  ReleaseSign,
} from '@/release/types'

const asked = async (url: string, init: RequestInit): Promise<Response | null> =>
  fetch(url, { ...init, signal: AbortSignal.timeout(RELEASE_ASK_TIMEOUT_MS) }).catch(() => null)

const served = async (
  url: string,
  init: RequestInit,
  absent: number[],
  read: (answer: Response) => Promise<boolean>,
): Promise<ReleaseServed> => {
  const answer = await asked(url, init)
  if (answer === null) return null
  if (absent.includes(answer.status)) return false
  if (!answer.ok) return null
  return read(answer).catch(() => null)
}

const npmServes = (name: string, version: string): Promise<ReleaseServed> =>
  served(releaseNpmDocument(name), { headers: { accept: RELEASE_NPM_ABBREVIATED } }, RELEASE_ABSENT, async (answer) =>
    Object.hasOwn(((await answer.json()) as ReleaseNpmDocument).versions ?? {}, version),
  )

const pypiServes = (version: string): Promise<ReleaseServed> =>
  served(RELEASE_PYPI_DOCUMENT, {}, RELEASE_ABSENT, async (answer) =>
    (((await answer.json()) as ReleasePypiDocument).releases?.[version]?.length ?? 0) > 0,
  )

const gemServes = (version: string): Promise<ReleaseServed> =>
  served(releaseGemFile(version), { method: 'HEAD' }, RELEASE_GEM_ABSENT, async () => true)

const nugetServes = (version: string): Promise<ReleaseServed> =>
  served(RELEASE_NUGET_INDEX, {}, RELEASE_ABSENT, async (answer) =>
    (((await answer.json()) as ReleaseNugetIndex).versions ?? []).includes(version.toLowerCase()),
  )

const crateServes = (version: string): Promise<ReleaseServed> =>
  served(RELEASE_CRATE_INDEX, {}, RELEASE_ABSENT, async (answer) =>
    (await answer.text())
      .split('\n')
      .filter((line) => line.trim())
      .some((line) => (JSON.parse(line) as ReleaseCrateLine).vers === version),
  )

const mavenServes = (version: string): Promise<ReleaseServed> =>
  served(RELEASE_MAVEN_METADATA, {}, RELEASE_ABSENT, async (answer) =>
    (await answer.text()).includes(releaseMavenVersion(version)),
  )

export const tagServes = (url: string, tag: string, env: Record<string, string | undefined>): ReleaseServed => {
  const done = Bun.spawnSync(['git', 'ls-remote', '--exit-code', url, releaseTagRef(tag)], {
    env,
    stdout: 'pipe',
    stderr: 'pipe',
  })
  if (done.exitCode === 0) return true
  if (done.exitCode === RELEASE_LS_REMOTE_NONE) return false
  return null
}

export const releaseServed = async (
  part: ReleaseOnly,
  version: string,
  env: Record<string, string | undefined>,
): Promise<ReleaseServed> => {
  if (part === RELEASE_ONLY.SDK) return npmServes(PRODUCT_PACKAGE, version)
  if (part === RELEASE_ONLY.CLI) return npmServes(RELEASE_CLI_PACKAGE, version)
  if (part === RELEASE_ONLY.SERVER) return npmServes(PRODUCT_SERVER_PACKAGE, version)
  if (part === RELEASE_ONLY.PYTHON) return pypiServes(version)
  if (part === RELEASE_ONLY.RUBY) return gemServes(version)
  if (part === RELEASE_ONLY.GO) return tagServes(RELEASE_GO_REPOSITORY_URL, releaseRepositoryTag(version), env)
  if (part === RELEASE_ONLY.PHP) return tagServes(PRODUCT_PHP_REPOSITORY_URL, releaseRepositoryTag(version), env)
  if (part === RELEASE_ONLY.LARAVEL) {
    return tagServes(PRODUCT_LARAVEL_REPOSITORY_URL, releaseRepositoryTag(version), env)
  }
  if (part === RELEASE_ONLY.JAVA) return mavenServes(version)
  if (part === RELEASE_ONLY.DOTNET) return nugetServes(version)
  return crateServes(version)
}

export const packagistLists = async (version: string, tries: number, waitMs: number): Promise<boolean> => {
  for (let attempt = 0; attempt < tries; attempt += 1) {
    const listed = await served(RELEASE_PACKAGIST_DOCUMENT, {}, RELEASE_ABSENT, async (answer) =>
      (((await answer.json()) as ReleasePackagistDocument).packages?.[PRODUCT_PACKAGIST_PACKAGE] ?? []).some(
        (entry) => entry.version === releasePackagistVersion(version),
      ),
    )
    if (listed) return true
    await Bun.sleep(waitMs)
  }
  return false
}

export const repositoryReleased = (run: ReleaseRun, repository: ReleaseRepository, workspace: string): void => {
  mkdirSync(workspace, { recursive: true })
  const clone = join(workspace, basename(repository.copy))
  run({ label: `Clone ${repository.url}`, command: ['git', 'clone', '--quiet', repository.url, clone], folder: workspace }, '')
  for (const entry of readdirSync(clone)) {
    if (entry !== RELEASE_GIT_FOLDER) rmSync(join(clone, entry), { recursive: true, force: true })
  }
  cpSync(repository.copy, clone, { recursive: true })
  run({ label: `Put the files of ${repository.version} in its place`, command: RELEASE_GIT_ADD, folder: clone }, '')
  const message = releaseRepositoryCommit(repository.version)
  run({ label: `Commit ${message}`, command: ['git', 'commit', '--quiet', '--message', message], folder: clone }, '')
  const tag = releaseRepositoryTag(repository.version)
  run({ label: `Tag it ${tag}`, command: ['git', 'tag', tag], folder: clone }, '')
  run(
    {
      label: `Push the commit and ${tag} to ${repository.url}`,
      command: releaseRepositoryPush(repository.version),
      folder: clone,
    },
    '',
  )
}

export const centralBundle = (
  run: ReleaseRun,
  sign: ReleaseSign,
  copy: string,
  version: string,
  workspace: string,
): string => {
  const stage = join(workspace, RELEASE_CENTRAL_STAGE)
  const target = join(stage, ...releaseMavenFolder(version))
  mkdirSync(target, { recursive: true })
  const base = `${PRODUCT_MAVEN_ARTIFACT}-${version}`
  for (const ending of RELEASE_CENTRAL_FILES) {
    const file = join(target, `${base}${ending}`)
    cpSync(join(copy, `${base}${ending}`), file)
    sign(file)
    const bytes = readFileSync(file)
    for (const algorithm of RELEASE_CENTRAL_SUMS) {
      writeFileSync(`${file}.${algorithm}`, new Bun.CryptoHasher(algorithm).update(bytes).digest('hex'))
    }
  }
  const bundle = join(workspace, `${base}${RELEASE_CENTRAL_BUNDLE}`)
  run({ label: 'Zip the bundle for Maven Central', command: ['zip', ...RELEASE_ZIP, bundle, RELEASE_CENTRAL_TOP], folder: stage }, '')
  return bundle
}

export const centralUploaded = async (
  bundle: string,
  version: string,
  token: string,
  origin: string,
): Promise<string> => {
  const form = new FormData()
  form.append(RELEASE_CENTRAL_FIELD, Bun.file(bundle), basename(bundle))
  const answer = await fetch(releaseCentralUpload(origin, version), {
    method: 'POST',
    headers: { authorization: releaseCentralAuthorization(token) },
    body: form,
  })
  const said = (await answer.text()).trim()
  if (answer.status !== RELEASE_HTTP_CREATED) throw new Error(releaseCentralRefused(answer.status, said))
  return said
}

export const centralSettled = async (
  id: string,
  token: string,
  origin: string,
  tries: number,
  waitMs: number,
): Promise<ReleaseCentralStatus> => {
  let last: ReleaseCentralStatus = {}
  for (let attempt = 0; attempt < tries; attempt += 1) {
    const answer = await fetch(releaseCentralStatus(origin, id), {
      method: 'POST',
      headers: { authorization: releaseCentralAuthorization(token) },
    }).catch(() => null)
    if (answer?.ok) {
      last = (await answer.json()) as ReleaseCentralStatus
      if (last.deploymentState && RELEASE_CENTRAL_SETTLED.includes(last.deploymentState)) return last
    }
    await Bun.sleep(waitMs)
  }
  return last
}
