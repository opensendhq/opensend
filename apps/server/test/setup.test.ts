import { PRODUCT_SERVER_PACKAGE, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import { afterEach, describe, expect, test } from 'bun:test'
import { spawn } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  SERVER_COMMAND_NAME,
  SERVER_FILE_LINE,
  SERVER_FIRST_BOOT_ADDRESS,
  SERVER_FIRST_BOOT_CODE_LINE,
  SERVER_FIRST_BOOT_HEAD_LINES,
  SERVER_ENGINE_PACKAGE,
  SERVER_FIRST_BOOT_LINE,
  SERVER_PACKAGES,
  SERVER_SERVICE_NAME,
  SERVER_SERVICE_USER,
  SERVER_SETUP_CODE_FLAG,
  SERVER_SETUP_FRESH_SUFFIX,
  SERVER_SETUP_KEPT,
  SERVER_SETUP_PRIVATE_MODE,
  SERVER_SETUP_ROOT_FLAG,
  SERVER_SETUP_RUN_MODE,
  SERVER_SETUP_URL_FLAG,
  SERVER_SETUP_WRITTEN,
} from '#server/constants/server-setup'
import { SERVER_PATHS } from '#server/constants/server-paths'
import { serverSystemPaths } from '#server/constants/server-system-paths'
import { SERVER_TEST_PATHS } from '#server/constants/server-test-paths'
import {
  SETUP_TEST_BUSY_FILE,
  SETUP_TEST_BUSY_TRIES,
  SETUP_TEST_CALLS_FILE,
  SETUP_TEST_CERTIFICATE_KINDS,
  SETUP_TEST_CERTIFICATE_SAID,
  SETUP_TEST_CODE_REFUSALS,
  SETUP_TEST_CODE_VARIABLE,
  SETUP_TEST_COMMAND_LINE,
  SETUP_TEST_COPY_COMMAND,
  SETUP_TEST_COPY_FILE,
  SETUP_TEST_EXAMPLE_REFUSAL,
  SETUP_TEST_FILE_MODE_MASK,
  SETUP_TEST_ISSUERS,
  SETUP_TEST_NO_OWNER,
  SETUP_TEST_OFFLINE_SAID,
  SETUP_TEST_OLD_AGE_MS,
  SETUP_TEST_OWN_CODE,
  SETUP_TEST_PACKAGE_COMMAND,
  SETUP_TEST_QUIET_COMMANDS,
  SETUP_TEST_SETUP_LINE,
  SETUP_TEST_HEALTHY,
  SETUP_TEST_LOOK_MS,
  SETUP_TEST_PROXY_COMMAND,
  SETUP_TEST_RUNNING_SAID,
  SETUP_TEST_SAID_FILE,
  SETUP_TEST_SHORT_CODE,
  SETUP_TEST_SLOW_DONE,
  SETUP_TEST_SLOW_STARTED,
  SETUP_TEST_STDIO,
  SETUP_TEST_STOP,
  SETUP_TEST_STUBS_SLOW,
  SETUP_TEST_UNWELL,
  SETUP_TEST_UNWELL_SAID,
  SETUP_TEST_STUBS,
  SETUP_TEST_STUBS_DIR,
  SETUP_TEST_STUBS_OFFLINE,
  SETUP_TEST_STUBS_UNPOINTED,
  SETUP_TEST_STUB_BUSY,
  SETUP_TEST_STUB_COPY,
  SETUP_TEST_STUB_OWNED,
  SETUP_TEST_STUB_QUIET,
  SETUP_TEST_STUB_RUNTIME,
  SETUP_TEST_STUB_RUNTIME_NO_ENGINE,
  SETUP_TEST_NO_ENGINE_SAID,
  SETUP_TEST_ENGINE_LINE,
  SETUP_TEST_ENGINE_SAID,
  SETUP_TEST_ENGINE_VARIABLE,
  SETUP_TEST_ROOT_IN_DATA,
  SETUP_TEST_BEFORE_CLOUDFLARE,
  SETUP_TEST_CLOUDFLARE_LINE,
  SETUP_TEST_PLATFORM_LINE,
  SETUP_TEST_SINCE_CLOUDFLARE,
  SETUP_TEST_CERTIFICATE_LINES,
  SETUP_TEST_STUB_RUNTIME_ENGINE,
  SETUP_TEST_STUB_UNOWNED,
  SETUP_TEST_UNIT_ESCAPES,
  SETUP_TEST_UNPOINTED_SAID,
  SETUP_TEST_UNSAFE_CODE,
  SETUP_TEST_UNIT_START,
  SETUP_TEST_WALK_EMAIL,
  SETUP_TEST_WALK_URL,
  SETUP_TEST_HOST,
  SETUP_TEST_ORIGIN,
  SETUP_TEST_PORT_LINE,
  SETUP_TEST_PROXY_TARGET,
  SETUP_TEST_REFUSED_URLS,
  SETUP_TEST_SECRET,
  SETUP_TEST_SHELLS,
  SETUP_TEST_SYNTAX_FLAG,
  SETUP_TEST_TEMP_PREFIX,
  SETUP_TEST_UNIT_LINES,
  SETUP_TEST_URL,
  SETUP_TEST_SETTING_EQUALS,
} from '#server/constants/setup-tests'
import { SMTP_ENV } from '#server/constants/smtp'
import { firstBootScript } from '#server/lib/first-boot'
import { runSetup, setupFiles } from '#server/lib/setup'
import { readSmtpSettings } from '#server/lib/smtp-settings'
import type { SetupWalk, SetupWalkInput } from '#server/types/interfaces/server-tests'
import type { ServerEnv } from '#server/types/types/server'

const folders: string[] = []
const paths = serverSystemPaths(SERVER_SERVICE_NAME, SERVER_COMMAND_NAME)

const folder = (): string => {
  const made = mkdtempSync(join(tmpdir(), SETUP_TEST_TEMP_PREFIX))
  folders.push(made)
  return made
}

const bodyOf = (path: string): string =>
  setupFiles(SETUP_TEST_URL, SETUP_TEST_SECRET)?.find((file) => file.path === path)?.body ?? ''

const envOf = (text: string): ServerEnv =>
  Object.fromEntries(
    text
      .split(SERVER_FILE_LINE)
      .filter(Boolean)
      .map((line) => {
        const at = line.indexOf(SETUP_TEST_SETTING_EQUALS)
        return [line.slice(0, at), line.slice(at + SETUP_TEST_SETTING_EQUALS.length)]
      }),
  )

const parses = (shell: string, file: string): boolean =>
  Bun.spawnSync([shell, SETUP_TEST_SYNTAX_FLAG, file]).exitCode === 0

const installer = join(import.meta.dir, SERVER_PATHS.INSTALLER)
const firstBoot = join(import.meta.dir, SERVER_PATHS.FIRST_BOOT)

const walk = (given: SetupWalkInput = {}): Promise<SetupWalk> => {
  const root = folder()
  const stubs = join(root, SETUP_TEST_STUBS_DIR)
  const calls = join(root, SETUP_TEST_CALLS_FILE)
  const runtime = join(root, paths.runtime)
  mkdirSync(stubs)
  mkdirSync(join(runtime, '..'), { recursive: true })
  mkdirSync(join(root, SERVER_TEST_PATHS.PROXY_FOLDER), { recursive: true })
  const stubbed: Record<string, string> = {
    ...Object.fromEntries(SETUP_TEST_QUIET_COMMANDS.map((name) => [name, SETUP_TEST_STUB_QUIET])),
    ...SETUP_TEST_STUBS,
    ...(given.busy ? { [SETUP_TEST_PACKAGE_COMMAND]: SETUP_TEST_STUB_BUSY } : {}),
    ...(given.unpointed ? SETUP_TEST_STUBS_UNPOINTED : {}),
    ...(given.offline ? SETUP_TEST_STUBS_OFFLINE : {}),
    ...(given.slowRuntime ? SETUP_TEST_STUBS_SLOW : {}),
  }
  if (given.noProxy) delete stubbed[SETUP_TEST_PROXY_COMMAND]
  for (const [name, body] of Object.entries(stubbed)) {
    writeFileSync(join(stubs, name), body, { mode: SERVER_SETUP_RUN_MODE })
  }
  const runtimeStub = given.noEngine
    ? SETUP_TEST_STUB_RUNTIME_NO_ENGINE
    : given.engine === false
      ? SETUP_TEST_STUB_RUNTIME
      : SETUP_TEST_STUB_RUNTIME_ENGINE
  if (!given.offline && !given.slowRuntime) {
    writeFileSync(runtime, runtimeStub, { mode: SERVER_SETUP_RUN_MODE })
  }
  writeFileSync(
    join(root, paths.wrapper),
    given.owned ? SETUP_TEST_STUB_OWNED : SETUP_TEST_STUB_UNOWNED,
    { mode: SERVER_SETUP_RUN_MODE },
  )
  return new Promise((resolve) => {
    const child = spawn('bash', [given.file ?? installer, ...(given.args ?? [])], {
      detached: true,
      stdio: SETUP_TEST_STDIO,
      env: {
        PATH: `${stubs}:${SERVER_TEST_PATHS.TOOL_FOLDERS}`,
        INSTALL_ROOT: root,
        CALLS: calls,
        ...(given.code === undefined ? {} : { [SETUP_TEST_CODE_VARIABLE]: given.code }),
        ...(given.engine === undefined
          ? {}
          : { [SETUP_TEST_ENGINE_VARIABLE]: given.engine ? SERVER_ENGINE_PACKAGE : '' }),
        BUSY: join(root, SETUP_TEST_BUSY_FILE),
        HEALTH: given.health ?? SETUP_TEST_HEALTHY,
        SAID: join(root, SETUP_TEST_SAID_FILE),
        SERVES: given.version ?? '',
      },
    })
    if (given.stopped) {
      const watch = setInterval(() => {
        if (!existsSync(calls) || !readFileSync(calls, 'utf8').includes(SETUP_TEST_SLOW_STARTED)) return
        clearInterval(watch)
        process.kill(-Number(child.pid), SETUP_TEST_STOP)
      }, SETUP_TEST_LOOK_MS)
    }
    const said: string[] = []
    child.stdout?.on('data', (chunk) => said.push(String(chunk)))
    child.stderr?.on('data', (chunk) => said.push(String(chunk)))
    child.on('close', (code) => {
      const logged = Bun.spawnSync(['cat', calls]).stdout.toString()
      resolve({ code, said: said.join(''), calls: logged.split(SERVER_FILE_LINE), root })
    })
  })
}

const certificateCopy = (root: string): string => {
  const line =
    bodyOf(paths.certificateUnit)
      .split(SERVER_FILE_LINE)
      .find((entry) => entry.startsWith(SETUP_TEST_UNIT_START)) ?? ''
  const plain = SETUP_TEST_UNIT_ESCAPES.reduce(
    (text, [written = '', read = '']) => text.replaceAll(written, read),
    line.slice(SETUP_TEST_UNIT_START.length, -1),
  )
  return [paths.proxyStore, paths.certificateKeyFile, paths.certificateFile].reduce(
    (text, path) => text.replaceAll(path, join(root, path)),
    plain,
  )
}

afterEach(() => {
  for (const made of folders.splice(0)) rmSync(made, { recursive: true, force: true })
})

describe('the files of a server', () => {
  test('agree with each other on the address, the port, the user and the certificate', () => {
    const settings = bodyOf(paths.settingsFile)
    expect(settings).toContain(`SERVER_URL=${SETUP_TEST_ORIGIN}\n`)
    expect(settings).toContain(`AUTH_SECRET=${SETUP_TEST_SECRET}\n`)
    expect(settings).toContain(`SERVER_DATA_DIR=${paths.dataDir}\n`)
    expect(settings).toContain(`${SETUP_TEST_PORT_LINE}\n`)
    expect(settings).toContain(`ENGINE_TLS_CERT=${paths.certificateFile}\n`)
    expect(settings).toContain(`ENGINE_TLS_KEY=${paths.certificateKeyFile}\n`)
    expect(settings).toContain(`${SMTP_ENV.CERT}=${paths.certificateFile}\n`)
    expect(settings).toContain(`${SMTP_ENV.KEY}=${paths.certificateKeyFile}\n`)
    expect(settings).not.toContain(`${SMTP_ENV.PORT}=`)
    expect(readSmtpSettings(envOf(settings))).toEqual({ settings: null, problems: [] })

    const proxy = bodyOf(paths.proxyFile)
    expect(proxy.startsWith(`${SETUP_TEST_HOST} {`)).toBe(true)
    expect(proxy).toContain(`reverse_proxy ${SETUP_TEST_PROXY_TARGET}`)

    const unit = bodyOf(paths.serviceUnit)
    expect(unit).toContain(`User=${SERVER_SERVICE_USER}\n`)
    expect(unit).toContain(`EnvironmentFile=${paths.settingsFile}\n`)
    expect(unit).toContain(`ExecStart=${paths.runtime} ${paths.program} start\n`)
    expect(unit).toContain(`ReadWritePaths=${paths.dataDir}\n`)
    expect(SETUP_TEST_UNIT_LINES.filter((line) => !unit.includes(`${line}\n`))).toEqual([])

    const certificate = bodyOf(paths.certificateUnit)
    expect(certificate).toContain(`${SETUP_TEST_HOST}/${SETUP_TEST_HOST}.crt`)
    expect(certificate).toContain(paths.certificateFile)
    expect(certificate).toContain(paths.certificateKeyFile)
    expect(certificate).toContain(`-o ${SERVER_SERVICE_USER} -g ${SERVER_SERVICE_USER} -m 0600`)
  })

  test('let the copy of the certificate, which runs as root, write to the data folder and nowhere else', () => {
    const certificate = bodyOf(paths.certificateUnit)
    const lines = certificate.split(SERVER_FILE_LINE)
    expect(SETUP_TEST_CERTIFICATE_LINES.filter((line) => !lines.includes(line))).toEqual([])
    expect(lines.filter((line) => line.startsWith('ReadWritePaths='))).toEqual([
      `ReadWritePaths=${paths.dataDir}`,
    ])
    expect(paths.certificateFile.startsWith(`${paths.dataDir}/`)).toBe(true)
  })

  test('copy the newest certificate with its own key when the proxy holds two, and fail while it holds none', () => {
    const root = folder()
    const stubs = join(root, SETUP_TEST_STUBS_DIR)
    const env = { PATH: `${stubs}:${SERVER_TEST_PATHS.TOOL_FOLDERS}` }
    mkdirSync(stubs)
    mkdirSync(join(root, paths.certificateDir), { recursive: true })
    writeFileSync(join(stubs, SETUP_TEST_COPY_COMMAND), SETUP_TEST_STUB_COPY, {
      mode: SERVER_SETUP_RUN_MODE,
    })
    const copy = certificateCopy(root)
    expect(Bun.spawnSync(['sh', '-c', copy], { env }).exitCode).not.toBe(0)

    const [older = '', newer = ''] = SETUP_TEST_ISSUERS
    for (const issuer of SETUP_TEST_ISSUERS) {
      const held = join(root, paths.proxyStore, issuer, SETUP_TEST_HOST)
      mkdirSync(held, { recursive: true })
      for (const kind of SETUP_TEST_CERTIFICATE_KINDS) {
        writeFileSync(join(held, `${SETUP_TEST_HOST}.${kind}`), `${issuer} ${kind}`)
      }
    }
    const [issued = ''] = SETUP_TEST_CERTIFICATE_KINDS
    const past = new Date(Date.now() - SETUP_TEST_OLD_AGE_MS)
    utimesSync(
      join(root, paths.proxyStore, older, SETUP_TEST_HOST, `${SETUP_TEST_HOST}.${issued}`),
      past,
      past,
    )
    expect(Bun.spawnSync(['sh', '-c', copy], { env }).exitCode).toBe(0)
    const [crt = '', key = ''] = SETUP_TEST_CERTIFICATE_KINDS
    expect(readFileSync(join(root, paths.certificateFile), 'utf8')).toBe(`${newer} ${crt}`)
    expect(readFileSync(join(root, paths.certificateKeyFile), 'utf8')).toBe(`${newer} ${key}`)
  })

  test('include a command that upgrades the server past its version range, and the engine to the version that server asks for, writes the files again and restarts the service', () => {
    const wrapper = bodyOf(paths.wrapper)
    const [server = '', engine = ''] = SERVER_PACKAGES
    expect(wrapper).toContain(`add ${server}@latest\n`)
    expect(wrapper).not.toContain(`update ${server}`)
    expect(wrapper).toContain(`[ ! -d node_modules/${engine} ] || ${paths.runtime} add "${engine}@$(`)
    expect(wrapper).toContain(`require('./node_modules/${server}/package.json').peerDependencies?.['${engine}']`)
    expect(wrapper).toContain(`${paths.program} setup ${SERVER_SETUP_URL_FLAG} "$SERVER_URL"\n`)
    expect(wrapper).toContain('systemctl daemon-reload\n')
    expect(wrapper).toContain(`systemctl restart ${SERVER_SERVICE_NAME}\n`)
    expect(wrapper).toContain(`. ${paths.settingsFile}`)
    expect(wrapper).toContain(
      `    cd ${paths.appDir}\n    exec runuser -u ${SERVER_SERVICE_USER} -- ${paths.runtime} ${paths.program}`,
    )
  })

  test('are refused for an address that is not a plain https host name', () => {
    const taken = SETUP_TEST_REFUSED_URLS.filter(
      (url) => setupFiles(url, SETUP_TEST_SECRET) !== null,
    )
    expect(taken).toEqual([])
  })
})

describe('setting a server up', () => {
  test('writes the files, keeps the secret on a second run, and makes the wrapper runnable', () => {
    const root = folder()
    const first = runSetup(SETUP_TEST_URL, root)
    expect(first.done).toBe(true)
    expect(first.lines.every((line) => line.startsWith(SERVER_SETUP_WRITTEN))).toBe(true)
    const settings = join(root, paths.settingsFile)
    const wrapper = join(root, paths.wrapper)
    const secret = readFileSync(settings, 'utf8')
    expect(statSync(settings).mode & SETUP_TEST_FILE_MODE_MASK).toBe(SERVER_SETUP_PRIVATE_MODE)
    expect(statSync(wrapper).mode & SETUP_TEST_FILE_MODE_MASK).toBe(SERVER_SETUP_RUN_MODE)
    expect(SETUP_TEST_SHELLS.every((shell) => parses(shell, wrapper))).toBe(true)

    const before = statSync(wrapper).ino
    const second = runSetup(SETUP_TEST_URL, root)
    expect(second.lines[0]).toBe(`${SERVER_SETUP_KEPT} ${paths.settingsFile}`)
    expect(readFileSync(settings, 'utf8')).toBe(secret)
    expect(second.lines.slice(1).every((line) => line.startsWith(SERVER_SETUP_WRITTEN))).toBe(true)
    expect(statSync(wrapper).ino).not.toBe(before)
    expect(existsSync(`${wrapper}${SERVER_SETUP_FRESH_SUFFIX}`)).toBe(false)
  })

  test('says what is missing, and writes nothing for an address it refuses', () => {
    const root = folder()
    const missing = runSetup(undefined, root)
    expect(missing.done).toBe(false)
    expect(missing.lines.join(' ')).toContain(SERVER_SETUP_URL_FLAG)
    const [refused = ''] = SETUP_TEST_REFUSED_URLS
    expect(runSetup(refused, root).done).toBe(false)
    const weak = runSetup(SETUP_TEST_URL, root, SETUP_TEST_SHORT_CODE)
    expect(weak.done).toBe(false)
    expect(weak.lines.join(' ')).toContain(SERVER_SETUP_CODE_FLAG)
    expect(Bun.spawnSync(['ls', '-A', root]).stdout.toString()).toBe('')
  })

  test('writes a setup code it is given into the settings, and none otherwise', () => {
    const plain = folder()
    expect(runSetup(SETUP_TEST_URL, plain).done).toBe(true)
    expect(readFileSync(join(plain, paths.settingsFile), 'utf8')).not.toContain('SERVER_SETUP_CODE')
    const coded = folder()
    expect(runSetup(SETUP_TEST_URL, coded, SETUP_TEST_OWN_CODE).done).toBe(true)
    expect(readFileSync(join(coded, paths.settingsFile), 'utf8')).toContain(
      `SERVER_SETUP_CODE=${SETUP_TEST_OWN_CODE}\n`,
    )
  })
})

describe('the install script', () => {
  test('parses, and names the product, the packages and the setup command as the program does', () => {
    const file = installer
    const script = readFileSync(file, 'utf8')
    expect(parses('bash', file)).toBe(true)
    expect(script).toContain(`\nNAME=${PRODUCT_SLUG}\n`)
    const [server = '', engine = ''] = SERVER_PACKAGES
    expect(server).toBe(PRODUCT_SERVER_PACKAGE)
    expect(script).toContain(`\nSERVER_NAME=${PRODUCT_SERVER_PACKAGE}\n`)
    expect(script).toContain('SERVER_PACKAGE="${SERVER_PACKAGE:-$SERVER_NAME}"')
    expect(engine).toBe(SERVER_ENGINE_PACKAGE)
    expect(script).toContain(`\nENGINE_NAME=${engine}\n`)
    expect(script).toContain(`\n${SETUP_TEST_ENGINE_VARIABLE}="\${${SETUP_TEST_ENGINE_VARIABLE}-$ENGINE_NAME}"\n`)
    expect(script).toContain(`setup ${SERVER_SETUP_URL_FLAG} "$URL"`)
    expect(script).toContain('--password-stdin')
    expect(script).not.toMatch(SETUP_TEST_ROOT_IN_DATA)
  })

  test('runs to the end with no terminal and no home folder, which is what a first boot is', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL, SETUP_TEST_WALK_EMAIL] })
    expect(done.said).not.toContain(SERVER_TEST_PATHS.TERMINAL)
    expect(done.code).toBe(0)
    const [server = '', engine = ''] = SERVER_PACKAGES
    expect(done.calls).toContain(`bun HOME=${SERVER_TEST_PATHS.ROOT_HOME} add ${server}`)
    expect(done.calls).toContain(`bun HOME=${SERVER_TEST_PATHS.ROOT_HOME} add ${engine}`)
    expect(done.said).toContain(SETUP_TEST_ENGINE_LINE)
    expect(done.said).not.toContain(SETUP_TEST_PLATFORM_LINE)
    expect(
      done.calls.some((line) =>
        line.endsWith(
          `setup ${SERVER_SETUP_URL_FLAG} ${SETUP_TEST_WALK_URL} ${SERVER_SETUP_ROOT_FLAG} ${done.root}`,
        ),
      ),
    ).toBe(true)
    expect(done.calls).toContain(`systemctl enable ${SERVER_SERVICE_NAME}`)
    expect(done.calls).toContain(`systemctl restart ${SERVER_SERVICE_NAME}`)
    expect(done.calls).toContain(
      `runuser -u ${SERVER_SERVICE_USER} -- mkdir -p -m 0700 ${done.root}${paths.certificateDir}`,
    )
    expect(done.said).toContain(SETUP_TEST_NO_OWNER)
    expect(done.said).toContain(SETUP_TEST_SETUP_LINE)
    expect(done.said).toContain(SETUP_TEST_COMMAND_LINE)
    expect(done.said.split(SETUP_TEST_NO_OWNER)).toHaveLength(2)
  })

  test('starts the server before it waits for a certificate', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL] })
    const started = done.calls.indexOf(`systemctl restart ${SERVER_SERVICE_NAME}`)
    const copied = done.calls.indexOf(`systemctl restart ${SERVER_SERVICE_NAME}-certificate.service`)
    expect(started).toBeGreaterThan(-1)
    expect(copied).toBeGreaterThan(started)
    expect(done.said).toContain(SETUP_TEST_CERTIFICATE_SAID)
  })

  test('waits for no certificate while the name points nowhere, and says what is left to do', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL], unpointed: true })
    expect(done.code).toBe(0)
    expect(done.said).toContain(SETUP_TEST_UNPOINTED_SAID)
    expect(done.said).not.toContain(SETUP_TEST_CERTIFICATE_SAID)
    expect(done.calls).toContain(`systemctl restart ${SERVER_SERVICE_NAME}`)
    expect(done.calls).toContain(`systemctl enable --now ${SERVER_SERVICE_NAME}-certificate.timer`)
  })

  test('says why the runtime could not be fetched, and installs nothing with it', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL], offline: true })
    expect(done.code).toBe(1)
    for (const line of SETUP_TEST_OFFLINE_SAID) expect(done.said).toContain(line)
    expect(done.calls.some((line) => line.startsWith('bun '))).toBe(false)
  })

  test('says that it runs only when our own server answered', async () => {
    const well = await walk({ args: [SETUP_TEST_WALK_URL] })
    expect(well.code).toBe(0)
    expect(well.said).toContain(SETUP_TEST_RUNNING_SAID)
    const unwell = await Promise.all(
      SETUP_TEST_UNWELL.map((health) => walk({ args: [SETUP_TEST_WALK_URL], health })),
    )
    for (const done of unwell) {
      expect(done.code).toBe(1)
      expect(done.said).toContain(SETUP_TEST_UNWELL_SAID)
      expect(done.said).not.toContain(SETUP_TEST_RUNNING_SAID)
    }
  })

  test('leaves nothing running and no file behind when a step fails or somebody stops it', async () => {
    for (const ended of [{ noProxy: true }, { stopped: true }]) {
      const done = await walk({ args: [SETUP_TEST_WALK_URL], slowRuntime: true, ...ended })
      expect(done.code).not.toBe(0)
      expect(done.calls).toContain(SETUP_TEST_SLOW_STARTED)
      expect(done.calls).not.toContain(SETUP_TEST_SLOW_DONE)
      expect(existsSync(join(done.root, SETUP_TEST_SAID_FILE))).toBe(false)
    }
  })

  test('hands a setup code it is given to the setup command, and refuses a weak one before it installs anything', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL], code: SETUP_TEST_OWN_CODE })
    expect(done.code).toBe(0)
    expect(
      done.calls.some((line) =>
        line.endsWith(
          `setup ${SERVER_SETUP_URL_FLAG} ${SETUP_TEST_WALK_URL} ${SERVER_SETUP_CODE_FLAG} ${SETUP_TEST_OWN_CODE} ${SERVER_SETUP_ROOT_FLAG} ${done.root}`,
        ),
      ),
    ).toBe(true)

    const [tooShort = '', unsafe = ''] = SETUP_TEST_CODE_REFUSALS
    const short = await walk({ args: [SETUP_TEST_WALK_URL], code: SETUP_TEST_SHORT_CODE })
    expect(short.code).toBe(1)
    expect(short.said).toContain(tooShort)
    expect(short.calls.join('')).toBe('')
    const shell = await walk({ args: [SETUP_TEST_WALK_URL], code: SETUP_TEST_UNSAFE_CODE })
    expect(shell.code).toBe(1)
    expect(shell.said).toContain(unsafe)
    expect(shell.calls.join('')).toBe('')
  })

  test('run again on a server that has its owner, starts it again and says nothing about an owner', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL], owned: true })
    expect(done.code).toBe(0)
    expect(done.calls).toContain(`systemctl restart ${SERVER_SERVICE_NAME}`)
    expect(done.said).not.toContain(SETUP_TEST_NO_OWNER)
  })

  test('waits for a package manager that is busy, as one is right after a server starts', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL], busy: true })
    expect(done.code).toBe(0)
    const asked = done.calls.filter((line) => line.startsWith(SETUP_TEST_PACKAGE_COMMAND))
    expect(asked.length).toBeGreaterThan(SETUP_TEST_BUSY_TRIES + 1)
    expect(done.calls).toContain(`systemctl restart ${SERVER_SERVICE_NAME}`)
  })

  test('leaves the engine out when ENGINE_PACKAGE is set empty, and says the server sends through the platform', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL], engine: false })
    expect(done.code).toBe(0)
    expect(done.calls).not.toContain(
      `bun HOME=${SERVER_TEST_PATHS.ROOT_HOME} add ${SERVER_ENGINE_PACKAGE}`,
    )
    expect(done.said).toContain(SETUP_TEST_PLATFORM_LINE)
    expect(done.said).not.toContain(SETUP_TEST_ENGINE_LINE)
  })

  test('names Cloudflare among the services once the server it installed can send through it', async () => {
    const walks = [SETUP_TEST_BEFORE_CLOUDFLARE, ...SETUP_TEST_SINCE_CLOUDFLARE].map((version) =>
      walk({ args: [SETUP_TEST_WALK_URL], engine: false, version }),
    )
    const [before, ...since] = await Promise.all(walks)
    expect(before?.said).toContain(SETUP_TEST_PLATFORM_LINE)
    for (const { said } of since) expect(said).toContain(SETUP_TEST_CLOUDFLARE_LINE)
  })

  test('installs the engine by default, as the image carries it', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL] })
    expect(done.code).toBe(0)
    expect(done.calls).toContain(
      `bun HOME=${SERVER_TEST_PATHS.ROOT_HOME} add ${SERVER_ENGINE_PACKAGE}`,
    )
    expect(done.said).toContain(SETUP_TEST_ENGINE_SAID)
    expect(done.said).toContain(SETUP_TEST_ENGINE_LINE)
    expect(done.said).not.toContain(SETUP_TEST_PLATFORM_LINE)
    expect(done.calls).toContain(`systemctl restart ${SERVER_SERVICE_NAME}`)
  })

  test('goes on without the engine when it was asked for and cannot be installed, and says how the server sends', async () => {
    const done = await walk({ args: [SETUP_TEST_WALK_URL], engine: true, noEngine: true })
    expect(done.code).toBe(0)
    expect(done.said).toContain(SETUP_TEST_NO_ENGINE_SAID)
    expect(done.said).toContain(SETUP_TEST_PLATFORM_LINE)
    expect(done.calls).toContain(`systemctl restart ${SERVER_SERVICE_NAME}`)
  })

  test('refuses the example address, so a copied sample never sets a server up', async () => {
    const done = await walk({ args: [SERVER_FIRST_BOOT_ADDRESS] })
    expect(done.code).toBe(1)
    expect(done.said).toContain(SETUP_TEST_EXAMPLE_REFUSAL)
    expect(done.calls.join('')).toBe('')
  })
})

describe('the first-boot file', () => {
  test('is the installer with the address on its third line, and takes no arguments', async () => {
    const written = readFileSync(firstBoot, 'utf8')
    expect(written).toBe(firstBootScript(readFileSync(installer, 'utf8')))
    const lines = written.split(SERVER_FILE_LINE)
    expect(lines[SERVER_FIRST_BOOT_HEAD_LINES]).toBe(SERVER_FIRST_BOOT_LINE)
    expect(lines[SERVER_FIRST_BOOT_HEAD_LINES + 1]).toBe(SERVER_FIRST_BOOT_CODE_LINE)
    expect(parses('bash', firstBoot)).toBe(true)

    const untouched = await walk({ file: firstBoot })
    expect(untouched.code).toBe(1)
    expect(untouched.said).toContain(SETUP_TEST_EXAMPLE_REFUSAL)

    const copy = join(folder(), SETUP_TEST_COPY_FILE)
    writeFileSync(copy, written.replace(SERVER_FIRST_BOOT_ADDRESS, SETUP_TEST_WALK_URL))
    const filled = await walk({ file: copy })
    expect(filled.code).toBe(0)
    expect(filled.calls).toContain(`systemctl restart ${SERVER_SERVICE_NAME}`)
    expect(filled.said).toContain(SETUP_TEST_NO_OWNER)
    expect(filled.calls.join(SERVER_FILE_LINE)).not.toContain(SERVER_SETUP_CODE_FLAG)

    const coded = join(folder(), SETUP_TEST_COPY_FILE)
    writeFileSync(
      coded,
      written
        .replace(SERVER_FIRST_BOOT_ADDRESS, SETUP_TEST_WALK_URL)
        .replace(SERVER_FIRST_BOOT_CODE_LINE, `${SERVER_FIRST_BOOT_CODE_LINE}${SETUP_TEST_OWN_CODE}`),
    )
    const withCode = await walk({ file: coded })
    expect(withCode.code).toBe(0)
    expect(withCode.calls.join(SERVER_FILE_LINE)).toContain(
      `${SERVER_SETUP_CODE_FLAG} ${SETUP_TEST_OWN_CODE}`,
    )
  })
})
