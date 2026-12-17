import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { PRODUCT_MAVEN_ARTIFACT, PRODUCT_SLUG } from '@api/constants/product-config'
import {
  RELEASE_BRANCH,
  RELEASE_CENTRAL_FIELD,
  RELEASE_CENTRAL_FILES,
  RELEASE_CENTRAL_PUBLISHING,
  RELEASE_CENTRAL_STATES,
  RELEASE_HTTP_CREATED,
  RELEASE_JAVA_JAR,
  RELEASE_SIGNATURE,
  RELEASE_TEST_BAD_REQUEST,
  RELEASE_TEST_BRANCH,
  RELEASE_TEST_BUNDLE_FILES,
  RELEASE_TEST_COPY,
  RELEASE_TEST_DEPLOYMENT,
  RELEASE_TEST_HIDDEN_FILE,
  RELEASE_TEST_HOST,
  RELEASE_TEST_IDENTITY,
  RELEASE_TEST_JAR,
  RELEASE_TEST_NEW_FILE,
  RELEASE_TEST_OLD_FILE,
  RELEASE_TEST_PASSWORD,
  RELEASE_TEST_REMOTE,
  RELEASE_TEST_STATES,
  RELEASE_TEST_USER,
  RELEASE_TEST_VERSION,
  releaseCentralToken,
  releaseMavenFolder,
  releaseRepositoryCommit,
  releaseRepositoryTag,
} from '@/release/constants'
import { centralBundle, centralSettled, centralUploaded, repositoryReleased, tagServes } from '@/release/registries'
import type { ReleaseStep } from '@/release/types'

const folders: string[] = []

const folder = (): string => {
  const made = mkdtempSync(join(tmpdir(), `${PRODUCT_SLUG}-release-test-`))
  folders.push(made)
  return made
}

afterEach(() => {
  for (const made of folders.splice(0)) rmSync(made, { recursive: true, force: true })
})

const run = (step: ReleaseStep): string => {
  const done = Bun.spawnSync(step.command, {
    cwd: step.folder,
    env: { ...process.env, ...RELEASE_TEST_IDENTITY, ...step.env },
    stdout: 'pipe',
    stderr: 'pipe',
  })
  if (done.exitCode !== 0) throw new Error(`${step.label}: ${done.stderr.toString()}`)
  return done.stdout.toString()
}

const git = (where: string, ...words: string[]): string =>
  run({ label: words.join(' '), command: ['git', ...words], folder: where }).trim()

describe('a version in a public repository of its own', () => {
  test('replaces the files there, commits them, tags the commit and pushes both', () => {
    const base = folder()
    const remote = join(base, RELEASE_TEST_REMOTE)
    git(base, 'init', '--quiet', '--bare', RELEASE_TEST_BRANCH, remote)
    const seed = join(base, 'seed')
    git(base, 'clone', '--quiet', remote, seed)
    git(seed, 'checkout', '--quiet', '-B', RELEASE_BRANCH)
    writeFileSync(join(seed, RELEASE_TEST_OLD_FILE), RELEASE_TEST_OLD_FILE)
    git(seed, 'add', '--all')
    git(seed, 'commit', '--quiet', '--message', releaseRepositoryCommit('1.0.0'))
    git(seed, 'push', '--quiet', 'origin', RELEASE_BRANCH)

    const copy = join(base, RELEASE_TEST_COPY)
    mkdirSync(copy)
    writeFileSync(join(copy, RELEASE_TEST_NEW_FILE), RELEASE_TEST_NEW_FILE)
    writeFileSync(join(copy, RELEASE_TEST_HIDDEN_FILE), RELEASE_TEST_HIDDEN_FILE)
    repositoryReleased(run, { url: remote, copy, version: RELEASE_TEST_VERSION }, join(base, 'work'))

    const env = { ...process.env, ...RELEASE_TEST_IDENTITY }
    expect(git(remote, 'ls-tree', '--name-only', RELEASE_BRANCH).split('\n')).toEqual([
      RELEASE_TEST_HIDDEN_FILE,
      RELEASE_TEST_NEW_FILE,
    ])
    expect(git(remote, 'log', '-1', '--format=%s', RELEASE_BRANCH)).toBe(releaseRepositoryCommit(RELEASE_TEST_VERSION))
    expect(git(remote, 'rev-parse', `${releaseRepositoryTag(RELEASE_TEST_VERSION)}^{commit}`)).toBe(
      git(remote, 'rev-parse', RELEASE_BRANCH),
    )
    expect(tagServes(remote, releaseRepositoryTag(RELEASE_TEST_VERSION), env)).toBe(true)
    expect(tagServes(remote, releaseRepositoryTag('0.0.1'), env)).toBe(false)
    expect(() => repositoryReleased(run, { url: remote, copy, version: RELEASE_TEST_VERSION }, join(base, 'again'))).toThrow()
  })
})

describe('a version for Maven Central', () => {
  const made = (): string => {
    const base = folder()
    const copy = join(base, 'copy')
    mkdirSync(copy)
    for (const ending of RELEASE_CENTRAL_FILES) {
      writeFileSync(join(copy, `${PRODUCT_MAVEN_ARTIFACT}-${RELEASE_TEST_VERSION}${ending}`), ending)
    }
    return centralBundle(run, (file) => writeFileSync(`${file}${RELEASE_SIGNATURE}`, file), copy, RELEASE_TEST_VERSION, join(base, 'work'))
  }

  test('is a bundle of the four files, each signed and with its four checksums, in the layout of Maven', () => {
    const bundle = made()
    const entries = run({ label: 'List the bundle', command: ['unzip', '-Z1', bundle], folder: tmpdir() })
      .trim()
      .split('\n')
    const place = releaseMavenFolder(RELEASE_TEST_VERSION).join('/')
    expect(entries).toHaveLength(RELEASE_TEST_BUNDLE_FILES)
    expect(entries.filter((entry) => !entry.startsWith(`${place}/`) || entry.endsWith('/'))).toEqual([])
    expect(entries).toContain(`${place}/${RELEASE_TEST_JAR}${RELEASE_SIGNATURE}`)
    const sum = run({
      label: 'Read a checksum',
      command: ['unzip', '-p', bundle, `${place}/${RELEASE_TEST_JAR}.sha1`],
      folder: tmpdir(),
    })
    expect(sum).toBe(new Bun.CryptoHasher('sha1').update(RELEASE_JAVA_JAR).digest('hex'))
  })

  test('is uploaded with the token, then followed until the portal takes it or refuses it', async () => {
    const bundle = made()
    const seen: Request[] = []
    let polls = 0
    const portal = Bun.serve({
      hostname: RELEASE_TEST_HOST,
      port: 0,
      fetch: async (request) => {
        seen.push(request.clone())
        const url = new URL(request.url)
        if (url.pathname.endsWith('upload')) {
          const file = (await request.formData()).get(RELEASE_CENTRAL_FIELD)
          return file instanceof Blob && file.size === readFileSync(bundle).length
            ? new Response(RELEASE_TEST_DEPLOYMENT, { status: RELEASE_HTTP_CREATED })
            : new Response('', { status: RELEASE_TEST_BAD_REQUEST })
        }
        const deploymentState = RELEASE_TEST_STATES[Math.min(polls, RELEASE_TEST_STATES.length - 1)]
        polls += 1
        return Response.json({ deploymentId: RELEASE_TEST_DEPLOYMENT, deploymentState })
      },
    })
    try {
      const origin = `http://${RELEASE_TEST_HOST}:${portal.port}`
      const token = releaseCentralToken(RELEASE_TEST_USER, RELEASE_TEST_PASSWORD)
      expect(Buffer.from(token, 'base64').toString()).toBe(`${RELEASE_TEST_USER}:${RELEASE_TEST_PASSWORD}`)
      const id = await centralUploaded(bundle, RELEASE_TEST_VERSION, token, origin)
      expect(id).toBe(RELEASE_TEST_DEPLOYMENT)
      const upload = new URL(seen[0]?.url ?? origin)
      expect(seen[0]?.method).toBe('POST')
      expect(upload.searchParams.get('publishingType')).toBe(RELEASE_CENTRAL_PUBLISHING)
      expect(upload.searchParams.get('name')).toContain(RELEASE_TEST_VERSION)
      expect(seen[0]?.headers.get('authorization')).toBe(`Bearer ${token}`)
      const status = await centralSettled(id, token, origin, RELEASE_TEST_STATES.length + 1, 1)
      expect(status.deploymentState).toBe(RELEASE_CENTRAL_STATES.PUBLISHING)
      expect(polls).toBe(RELEASE_TEST_STATES.length)
      const other = join(folder(), RELEASE_TEST_OLD_FILE)
      writeFileSync(other, RELEASE_TEST_OLD_FILE)
      await expect(centralUploaded(other, RELEASE_TEST_VERSION, token, origin)).rejects.toThrow(
        String(RELEASE_TEST_BAD_REQUEST),
      )
    } finally {
      await portal.stop(true)
    }
  })
})
