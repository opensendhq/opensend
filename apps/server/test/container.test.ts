import { valuesOf } from '@repo/api/constants/sets'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_SMTP_PORT } from '@repo/api/constants/dashboard-smtp'
import { PRODUCT_IMAGE_VERSION } from '@repo/api/constants/server-package'
import {
  PRODUCT_ENV_PREFIX,
  PRODUCT_IMAGE,
  PRODUCT_SERVER_PACKAGE,
} from '@repo/api/constants/product-config'
import { afterEach, describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  chmodSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import {
  SERVER_COMMANDS,
  SERVER_ENGINE_IMAGE_PACKAGE,
  SERVER_ENV,
  SERVER_PASSED_ENV,
  SERVER_VERSION,
} from '#server/constants/server'
import {
  SERVER_BUNDLE_ALIASES,
  SERVER_BUNDLE_NAME,
  SERVER_BUNDLE_WORKER_ALIAS,
} from '#server/constants/server-bundle'
import { SERVER_PATHS } from '#server/constants/server-paths'
import {
  SERVER_COMMAND_NAME,
  SERVER_FILE_LINE,
  SERVER_SETUP_PRIVATE_MODE,
  SERVER_SETUP_RUN_MODE,
} from '#server/constants/server-setup'
import { SERVER_TEST_PATHS } from '#server/constants/server-test-paths'
import {
  CONTAINER_TEST_BUILD_KEY,
  CONTAINER_TEST_BUILD_LINES,
  CONTAINER_TEST_CERTIFICATE_COMMAND,
  CONTAINER_TEST_CERTIFICATE_WORDS,
  CONTAINER_TEST_CERT_FILE,
  CONTAINER_TEST_DATA_DIR,
  CONTAINER_TEST_EXPOSE,
  CONTAINER_TEST_HOST,
  CONTAINER_TEST_KEY_FILE,
  CONTAINER_TEST_LOCKED_MODE,
  CONTAINER_TEST_LOCKED_REFUSAL,
  CONTAINER_TEST_LOOK_MS,
  CONTAINER_TEST_NAME_REFUSAL,
  CONTAINER_TEST_ONCE,
  CONTAINER_TEST_REST_SECONDS,
  CONTAINER_TEST_PLATFORM_PORT,
  CONTAINER_TEST_PORT_CALLS,
  CONTAINER_TEST_PROGRAM,
  CONTAINER_TEST_PULLED_LINE,
  CONTAINER_TEST_RUNTIME,
  CONTAINER_TEST_SECRET,
  CONTAINER_TEST_SECRET_FILE,
  CONTAINER_TEST_SECRET_SHAPE,
  CONTAINER_TEST_SETTINGS,
  CONTAINER_TEST_SETUP_CODE,
  CONTAINER_TEST_SITE_PORT,
  CONTAINER_TEST_SMTP_PORT,
  CONTAINER_TEST_STORE_DIR,
  CONTAINER_TEST_STUB_PORT_RUNTIME,
  CONTAINER_TEST_STUB_RUNTIME,
  CONTAINER_TEST_TLS_DIR,
  CONTAINER_TEST_TRUSTED,
  CONTAINER_TEST_WORD_GAP,
  SETUP_TEST_CALLS_FILE,
  SETUP_TEST_CERTIFICATE_KINDS,
  SETUP_TEST_COPY_COMMAND,
  SETUP_TEST_FILE_MODE_MASK,
  SETUP_TEST_ISSUERS,
  SETUP_TEST_OLD_AGE_MS,
  SETUP_TEST_SHELLS,
  SETUP_TEST_STUBS_DIR,
  SETUP_TEST_STUB_COPY,
  SETUP_TEST_SYNTAX_FLAG,
  SETUP_TEST_TEMP_PREFIX,
  SETUP_TEST_WALK_EMAIL,
} from '#server/constants/setup-tests'
import { SMTP_ENV } from '#server/constants/smtp'

const folders: string[] = []
const start = join(import.meta.dir, SERVER_PATHS.CONTAINER_START)

const folder = (): string => {
  const made = mkdtempSync(join(tmpdir(), SETUP_TEST_TEMP_PREFIX))
  folders.push(made)
  for (const name of [SETUP_TEST_STUBS_DIR, CONTAINER_TEST_DATA_DIR, CONTAINER_TEST_TLS_DIR]) {
    mkdirSync(join(made, name))
  }
  writeFileSync(join(made, SETUP_TEST_STUBS_DIR, CONTAINER_TEST_RUNTIME), CONTAINER_TEST_STUB_RUNTIME, {
    mode: SERVER_SETUP_RUN_MODE,
  })
  writeFileSync(join(made, SETUP_TEST_STUBS_DIR, SETUP_TEST_COPY_COMMAND), SETUP_TEST_STUB_COPY, {
    mode: SERVER_SETUP_RUN_MODE,
  })
  return made
}

const settingsOf = (root: string): Record<string, string> => ({
  PATH: `${join(root, SETUP_TEST_STUBS_DIR)}:${SERVER_TEST_PATHS.TOOL_FOLDERS}`,
  CALLS: join(root, SETUP_TEST_CALLS_FILE),
  SERVER_PROGRAM: CONTAINER_TEST_PROGRAM,
  SERVER_DATA_DIR: join(root, CONTAINER_TEST_DATA_DIR),
  PROXY_STORE: join(root, CONTAINER_TEST_STORE_DIR),
  TLS_DIR: join(root, CONTAINER_TEST_TLS_DIR),
})

const started = (root: string, words: string[], extra: Record<string, string> = {}) =>
  Bun.spawnSync(['sh', start, ...words], {
    env: { ...settingsOf(root), TLS_ONCE: CONTAINER_TEST_ONCE, ...extra },
  })

const holdCertificate = (root: string, issuer: string): void => {
  const held = join(root, CONTAINER_TEST_STORE_DIR, issuer, CONTAINER_TEST_HOST)
  mkdirSync(held, { recursive: true })
  for (const kind of SETUP_TEST_CERTIFICATE_KINDS) {
    writeFileSync(join(held, `${CONTAINER_TEST_HOST}.${kind}`), `${issuer} ${kind}`)
  }
}

const called = (secret: string, ...words: string[]): string =>
  ['bun', `AUTH_SECRET=${secret}`, CONTAINER_TEST_PROGRAM, ...words].join(' ')

const callsOf = (root: string): string[] =>
  readFileSync(join(root, SETUP_TEST_CALLS_FILE), 'utf8').split(SERVER_FILE_LINE).filter(Boolean)

afterEach(() => {
  for (const made of folders.splice(0)) rmSync(made, { recursive: true, force: true })
})

describe('the start script of the container', () => {
  test('parses in the shells an image can have', () => {
    const parsed = SETUP_TEST_SHELLS.filter(
      (shell) => Bun.spawnSync([shell, SETUP_TEST_SYNTAX_FLAG, start]).exitCode === 0,
    )
    expect(parsed).toEqual(SETUP_TEST_SHELLS)
  })

  test('makes a secret at the first start, keeps it private, and hands the same one to every later command', () => {
    const root = folder()
    const kept = join(root, CONTAINER_TEST_DATA_DIR, CONTAINER_TEST_SECRET_FILE)
    expect(started(root, [SERVER_COMMANDS.START]).exitCode).toBe(0)
    const secret = readFileSync(kept, 'utf8')
    expect(CONTAINER_TEST_SECRET_SHAPE.test(secret)).toBe(true)
    expect(statSync(kept).mode & SETUP_TEST_FILE_MODE_MASK).toBe(SERVER_SETUP_PRIVATE_MODE)

    expect(started(root, [SERVER_COMMANDS.OWNER, SETUP_TEST_WALK_EMAIL]).exitCode).toBe(0)
    expect(readFileSync(kept, 'utf8')).toBe(secret)
    expect(callsOf(root)).toEqual([
      called(secret, SERVER_COMMANDS.START),
      called(secret, SERVER_COMMANDS.OWNER, SETUP_TEST_WALK_EMAIL),
    ])
  })

  test('uses the secret it is given, and then writes none', () => {
    const root = folder()
    const done = started(root, [SERVER_COMMANDS.START], { AUTH_SECRET: CONTAINER_TEST_SECRET })
    expect(done.exitCode).toBe(0)
    expect(existsSync(join(root, CONTAINER_TEST_DATA_DIR, CONTAINER_TEST_SECRET_FILE))).toBe(false)
    expect(callsOf(root)).toEqual([called(CONTAINER_TEST_SECRET, SERVER_COMMANDS.START)])
  })

  test('copies the newest certificate with its own key, fails while the proxy holds none, and asks for the name', () => {
    const root = folder()
    expect(started(root, CONTAINER_TEST_CERTIFICATE_WORDS).exitCode).toBe(1)

    const [older = '', newer = ''] = SETUP_TEST_ISSUERS
    for (const issuer of SETUP_TEST_ISSUERS) holdCertificate(root, issuer)
    const [crt = '', key = ''] = SETUP_TEST_CERTIFICATE_KINDS
    const past = new Date(Date.now() - SETUP_TEST_OLD_AGE_MS)
    utimesSync(
      join(root, CONTAINER_TEST_STORE_DIR, older, CONTAINER_TEST_HOST, `${CONTAINER_TEST_HOST}.${crt}`),
      past,
      past,
    )
    expect(started(root, CONTAINER_TEST_CERTIFICATE_WORDS).exitCode).toBe(0)
    const tls = join(root, CONTAINER_TEST_TLS_DIR)
    expect(readFileSync(join(tls, CONTAINER_TEST_CERT_FILE), 'utf8')).toBe(`${newer} ${crt}`)
    expect(readFileSync(join(tls, CONTAINER_TEST_KEY_FILE), 'utf8')).toBe(`${newer} ${key}`)
    expect(existsSync(join(root, SETUP_TEST_CALLS_FILE))).toBe(false)

    const unnamed = started(root, [CONTAINER_TEST_CERTIFICATE_COMMAND])
    expect(unnamed.exitCode).not.toBe(0)
    expect(unnamed.stderr.toString()).toContain(CONTAINER_TEST_NAME_REFUSAL)
  })

  test('stops at once when it is told to, while it waits for the next certificate', async () => {
    const root = folder()
    const [issuer = ''] = SETUP_TEST_ISSUERS
    holdCertificate(root, issuer)
    const waiting = Bun.spawn(['sh', start, ...CONTAINER_TEST_CERTIFICATE_WORDS], {
      env: { ...settingsOf(root), TLS_EVERY: CONTAINER_TEST_REST_SECONDS },
      stderr: 'pipe',
    })
    const copied = join(root, CONTAINER_TEST_TLS_DIR, CONTAINER_TEST_KEY_FILE)
    while (!existsSync(copied)) await Bun.sleep(CONTAINER_TEST_LOOK_MS)
    waiting.kill()
    expect(await waiting.exited).toBe(0)
  })

  test('listens on the port a platform gives in PORT, unless the server has its own', () => {
    const root = folder()
    writeFileSync(join(root, SETUP_TEST_STUBS_DIR, CONTAINER_TEST_RUNTIME), CONTAINER_TEST_STUB_PORT_RUNTIME, {
      mode: SERVER_SETUP_RUN_MODE,
    })
    expect(started(root, [SERVER_COMMANDS.START], { PORT: CONTAINER_TEST_PLATFORM_PORT }).exitCode).toBe(0)
    expect(callsOf(root)).toEqual(CONTAINER_TEST_PORT_CALLS)
  })

  test('stops with a sentence that says what to do when it cannot write its data folder', () => {
    const root = folder()
    chmodSync(join(root, CONTAINER_TEST_DATA_DIR), CONTAINER_TEST_LOCKED_MODE)
    const done = started(root, [SERVER_COMMANDS.START])
    expect(done.exitCode).toBe(1)
    expect(done.stderr.toString()).toContain(CONTAINER_TEST_LOCKED_REFUSAL)
    expect(existsSync(join(root, SETUP_TEST_CALLS_FILE))).toBe(false)
  })
})

describe('the image and the group of containers', () => {
  test('pull the published image by the name the config gives, and build it from the repository only with the second file', () => {
    const group = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_GROUP), 'utf8')
    const built = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_BUILD), 'utf8')
    expect(group.split(CONTAINER_TEST_PULLED_LINE)).toHaveLength(3)
    expect(group).not.toContain(CONTAINER_TEST_BUILD_KEY)
    for (const line of CONTAINER_TEST_BUILD_LINES) expect(built).toContain(line)
  })

  test('carry the engine of one version, which the build from the repository takes too unless it is set empty', () => {
    const image = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_IMAGE), 'utf8')
    const built = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_BUILD), 'utf8')
    expect(image).toContain(`ARG ENGINE_PACKAGE="${SERVER_ENGINE_IMAGE_PACKAGE}"\n`)
    expect(built).toContain(`ENGINE_PACKAGE: \${ENGINE_PACKAGE-${SERVER_ENGINE_IMAGE_PACKAGE}}\n`)
  })

  test('run the SMTP relay alone in front of an API, with the certificate Caddy gets for its name and no health check over HTTP', () => {
    const relay = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_RELAY), 'utf8')
    expect(relay).toContain(`    command: ${SERVER_COMMANDS.RELAY}\n`)
    expect(relay).toContain('SERVER_SMTP_API_URL: ${SMTP_API_URL:?')
    expect(relay).toContain(`SERVER_SMTP_CERT: /tls/${CONTAINER_TEST_CERT_FILE}\n`)
    expect(relay).toContain(`SERVER_SMTP_KEY: /tls/${CONTAINER_TEST_KEY_FILE}\n`)
    expect(relay).toContain('      - tls:/tls:ro\n')
    expect(relay).toContain('    command: certificate ${SERVER_NAME}\n')
    expect(relay.split('healthcheck:\n      disable: true').length).toBe(3)
  })

  test('give Fly.io the newest image that is published, the port the server listens on, a volume for the data and a machine that never stops', () => {
    const fly = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_FLY), 'utf8')
    expect(fly).toContain(`image = "${PRODUCT_IMAGE}:${PRODUCT_IMAGE_VERSION}"\n`)
    expect(fly).toContain(`internal_port = ${CONTAINER_TEST_SITE_PORT}\n`)
    expect(fly).toContain('destination = "/data"\n')
    expect(fly).toContain('auto_stop_machines = "off"\n')
    expect(fly).toContain('min_machines_running = 1\n')
  })

  test('give Coolify the newest image that is published, its address on the port the server listens on, and a folder that lasts', () => {
    const coolify = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_COOLIFY), 'utf8')
    const manifest = JSON.parse(readFileSync(join(import.meta.dir, SERVER_PATHS.PACKAGE_MANIFEST), 'utf8'))
    expect(manifest.version).toBe(SERVER_VERSION)
    expect(coolify).toContain(`image: ${PRODUCT_IMAGE}:${PRODUCT_IMAGE_VERSION}\n`)
    expect(coolify).toContain(`- SERVICE_URL_${PRODUCT_ENV_PREFIX}_${CONTAINER_TEST_SITE_PORT}\n`)
    expect(coolify).toContain(`- ${SERVER_ENV.URL}=\${SERVICE_URL_${PRODUCT_ENV_PREFIX}}\n`)
    expect(coolify).toContain(`- ${SERVER_ENV.TRUSTED_PROXIES}=${CONTAINER_TEST_TRUSTED}\n`)
    expect(coolify).toContain(`:${SERVER_PATHS.CONTAINER_DATA}\n`)
  })

  test('hand the server every setting a container can use, and each one is a setting it reads', () => {
    const group = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_GROUP), 'utf8')
    const coolify = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_COOLIFY), 'utf8')
    const read: string[] = [...SERVER_PASSED_ENV, ...valuesOf(SERVER_ENV)]
    for (const name of CONTAINER_TEST_SETTINGS) {
      expect(read).toContain(name)
      expect(group).toContain(`\n      ${name}: \${${name}:-}\n`)
      expect(coolify).toContain(`\n      - ${name}=\${${name}:-}\n`)
    }
  })

  test('bundle the server with the alias the API Worker needs, so a fresh install starts', () => {
    const worker = readFileSync(join(import.meta.dir, SERVER_PATHS.WORKER_CONFIG), 'utf8')
    const alias = SERVER_BUNDLE_WORKER_ALIAS.exec(worker)?.[1] ?? '{}'
    expect(JSON.parse(alias)).toEqual(SERVER_BUNDLE_ALIASES)
  })

  test('name the program, its folders and its health address as the start script and the server do', () => {
    const image = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_IMAGE), 'utf8')
    const group = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_GROUP), 'utf8')
    const script = readFileSync(start, 'utf8')
    const tls = SERVER_PATHS.CONTAINER_TLS

    const manifest = JSON.parse(readFileSync(join(import.meta.dir, SERVER_PATHS.PACKAGE_MANIFEST), 'utf8'))
    const shipped = manifest.files.map((file: string) => join(dirname(SERVER_PATHS.CONTAINER_PROGRAM), file))

    expect(SERVER_PATHS.CONTAINER_PROGRAM).toContain(`node_modules/${PRODUCT_SERVER_PACKAGE}/`)
    expect(shipped).toContain(SERVER_PATHS.CONTAINER_SHIPPED_GROUP)
    expect(manifest.files.filter((file: string) => file.endsWith('.js'))).toEqual([SERVER_BUNDLE_NAME])
    expect(script).toContain(`:-${SERVER_PATHS.CONTAINER_PROGRAM}}`)
    expect(script).toContain(`:-${SERVER_PATHS.CONTAINER_DATA}}`)
    expect(script).toContain(`:-${tls}}`)
    expect(image).toContain(`./node_modules/${PRODUCT_SERVER_PACKAGE}\n`)
    expect(image).toContain(`ENTRYPOINT ["${SERVER_COMMAND_NAME}"]\n`)
    expect(image).toContain(`CMD ["${SERVER_COMMANDS.START}"]\n`)
    expect(image).toContain(`SERVER_DATA_DIR=${SERVER_PATHS.CONTAINER_DATA} `)
    expect(image).toContain(SERVER_PATHS.CONTAINER_HEALTH_ORIGIN)
    expect(image).toContain(API_PATHS.DASHBOARD_HEALTH)
    expect(group).toContain(`data:${SERVER_PATHS.CONTAINER_DATA}\n`)
    expect(group).toContain(`ENGINE_TLS_CERT: ${tls}/${CONTAINER_TEST_CERT_FILE}\n`)
    expect(group).toContain(`ENGINE_TLS_KEY: ${tls}/${CONTAINER_TEST_KEY_FILE}\n`)
    expect(group).toContain(`command: ${CONTAINER_TEST_CERTIFICATE_COMMAND} `)
    expect(group).toContain(`${SERVER_ENV.SETUP_CODE}: ${CONTAINER_TEST_SETUP_CODE}\n`)
    expect(group).toContain(`${SERVER_ENV.TRUSTED_PROXIES}: ${CONTAINER_TEST_TRUSTED}\n`)
  })

  test('hand SMTP the copied certificate by the names the server reads, and open its port', () => {
    const image = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_IMAGE), 'utf8')
    const group = readFileSync(join(import.meta.dir, SERVER_PATHS.CONTAINER_GROUP), 'utf8')
    const tls = SERVER_PATHS.CONTAINER_TLS
    const port = String(DASHBOARD_SMTP_PORT)
    const exposed = image
      .split(SERVER_FILE_LINE)
      .find((line) => line.startsWith(CONTAINER_TEST_EXPOSE))

    expect(group).toContain(`${SMTP_ENV.PORT}: ${CONTAINER_TEST_SMTP_PORT}\n`)
    expect(group).toContain(`${SMTP_ENV.CERT}: ${tls}/${CONTAINER_TEST_CERT_FILE}\n`)
    expect(group).toContain(`${SMTP_ENV.KEY}: ${tls}/${CONTAINER_TEST_KEY_FILE}\n`)
    expect(group).toContain(`'${port}:${port}'\n`)
    expect(exposed?.split(CONTAINER_TEST_WORD_GAP)).toContain(port)
  })
})
