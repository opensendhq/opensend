import { PRODUCT_SLUG } from '@repo/api/constants/product-config'
import { afterEach, describe, expect, test } from 'bun:test'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  DOCKER_TEST_APP_FOLDER,
  DOCKER_TEST_BUSY_TRIES,
  DOCKER_TEST_BARE_FOLDER,
  DOCKER_TEST_CALLS,
  DOCKER_TEST_CLOUDFLARE_LINE,
  DOCKER_TEST_COMMAND_FILE,
  DOCKER_TEST_COMPOSE_CLOSE,
  DOCKER_TEST_COMPOSE_OPEN,
  DOCKER_TEST_DOCKER_SCRIPT,
  DOCKER_TEST_EXAMPLE,
  DOCKER_TEST_FIRST_BOOT_SETTINGS,
  DOCKER_TEST_FIRST_BOOT_URL,
  DOCKER_TEST_FIRST_SEND_LINE,
  DOCKER_TEST_FIRST_SERVER,
  DOCKER_TEST_FIRST_SETTINGS,
  DOCKER_TEST_FORMER_GROUP_FILE,
  DOCKER_TEST_GIVEN,
  DOCKER_TEST_GROUP_ADVICE,
  DOCKER_TEST_GROUP_FILE,
  DOCKER_TEST_GROUP_LACKS,
  DOCKER_TEST_HOST,
  DOCKER_TEST_IMAGE_LINE,
  DOCKER_TEST_KEPT_SETTINGS,
  DOCKER_TEST_LAST_LINE,
  DOCKER_TEST_LATER_DOCKER,
  DOCKER_TEST_LATER_SETTING,
  DOCKER_TEST_NO_OWNER,
  DOCKER_TEST_NOT_HOSTS,
  DOCKER_TEST_OTHER_HOST,
  DOCKER_TEST_OWN_CODE,
  DOCKER_TEST_OWN_GROUP_FILE,
  DOCKER_TEST_PASSWORD_WORDS,
  DOCKER_TEST_PIPED_STDIO,
  DOCKER_TEST_REFUSALS,
  DOCKER_TEST_RENAMED_SETTING,
  DOCKER_TEST_RETRY_SAID,
  DOCKER_TEST_SEND_LINE,
  DOCKER_TEST_SETTINGS_FILE,
  DOCKER_TEST_SETTINGS_MODE,
  DOCKER_TEST_SETUP_LINE,
  DOCKER_TEST_SHORT_CODE,
  DOCKER_TEST_STDIN_FLAG,
  DOCKER_TEST_STUB_DOCKER,
  DOCKER_TEST_STUBS,
  DOCKER_TEST_TAKEN_PORT,
  DOCKER_TEST_UNSAFE_CODE,
  DOCKER_TEST_UNHEALTHY,
  DOCKER_TEST_UPGRADE_WORD,
  DOCKER_TEST_VERSION,
} from '#server/constants/docker-install-tests'
import {
  SERVER_FILE_LINE,
  SERVER_FIRST_BOOT_ADDRESS,
  SERVER_FIRST_BOOT_CODE_LINE,
  SERVER_FIRST_BOOT_HEAD_LINES,
  SERVER_FIRST_BOOT_LINE,
  SERVER_SETUP_RUN_MODE,
} from '#server/constants/server-setup'
import { SERVER_PATHS } from '#server/constants/server-paths'
import { SERVER_TEST_PATHS } from '#server/constants/server-test-paths'
import {
  SETUP_TEST_BEFORE_CLOUDFLARE,
  SETUP_TEST_BUSY_FILE,
  SETUP_TEST_CALLS_FILE,
  SETUP_TEST_COPY_FILE,
  SETUP_TEST_FILE_MODE_MASK,
  SETUP_TEST_RUNNING_SAID,
  SETUP_TEST_SINCE_CLOUDFLARE,
  SETUP_TEST_STDIO,
  SETUP_TEST_STUBS_DIR,
  SETUP_TEST_SYNTAX_FLAG,
  SETUP_TEST_TEMP_PREFIX,
  SETUP_TEST_UNWELL_SAID,
} from '#server/constants/setup-tests'
import { firstBootScript } from '#server/lib/first-boot'
import type { DockerWalkInput, SetupWalk } from '#server/types/interfaces/server-tests'

const folders: string[] = []
const installer = join(import.meta.dir, SERVER_PATHS.DOCKER_INSTALLER)
const firstBoot = join(import.meta.dir, SERVER_PATHS.DOCKER_FIRST_BOOT)
const group = join(import.meta.dir, SERVER_PATHS.CONTAINER_GROUP)

const folder = (): string => {
  const made = mkdtempSync(join(tmpdir(), SETUP_TEST_TEMP_PREFIX))
  folders.push(made)
  return made
}

const callsOf = (root: string): string[] => {
  const file = join(root, SETUP_TEST_CALLS_FILE)
  return existsSync(file) ? readFileSync(file, 'utf8').split(SERVER_FILE_LINE).filter(Boolean) : []
}

const walk = (given: DockerWalkInput = {}): Promise<SetupWalk> => {
  const root = given.root ?? folder()
  const stubs = join(root, SETUP_TEST_STUBS_DIR)
  mkdirSync(stubs, { recursive: true })
  rmSync(join(root, SETUP_TEST_CALLS_FILE), { force: true })
  for (const [name, body] of Object.entries(DOCKER_TEST_STUBS)) {
    writeFileSync(join(stubs, name), body, { mode: SERVER_SETUP_RUN_MODE })
  }
  writeFileSync(join(stubs, DOCKER_TEST_LATER_DOCKER), DOCKER_TEST_STUB_DOCKER, {
    mode: SERVER_SETUP_RUN_MODE,
  })
  if (given.docker !== false) {
    writeFileSync(join(stubs, 'docker'), DOCKER_TEST_STUB_DOCKER, { mode: SERVER_SETUP_RUN_MODE })
  }
  if (given.bare) mkdirSync(join(root, DOCKER_TEST_APP_FOLDER, DOCKER_TEST_BARE_FOLDER), { recursive: true })
  const script = given.file ?? installer
  return new Promise((resolve) => {
    const child = spawn('bash', given.piped ? [DOCKER_TEST_STDIN_FLAG, ...(given.args ?? [])] : [script, ...(given.args ?? [])], {
      detached: true,
      stdio: given.piped ? DOCKER_TEST_PIPED_STDIO : SETUP_TEST_STDIO,
      env: {
        PATH: `${stubs}:${SERVER_TEST_PATHS.TOOL_FOLDERS}`,
        INSTALL_ROOT: root,
        CALLS: join(root, SETUP_TEST_CALLS_FILE),
        STUBS: stubs,
        DOCKER_INSTALLER: DOCKER_TEST_DOCKER_SCRIPT,
        ...(given.code === undefined ? {} : { SETUP_CODE: given.code }),
        ...(given.version === undefined ? {} : { OPENSEND_VERSION: given.version }),
        ...(given.serves === undefined ? {} : { SERVES: given.serves }),
        ...(given.health === undefined ? {} : { HEALTH: given.health }),
        ...(given.owned ? { OWNED: '1' } : {}),
        ...(given.taken ? { TAKEN: given.taken } : {}),
        ...(given.resolves ? { RESOLVES: '1' } : {}),
        ...(given.busy ? { BUSY: join(root, SETUP_TEST_BUSY_FILE), BUSY_TRIES: DOCKER_TEST_BUSY_TRIES } : {}),
      },
    })
    if (given.piped) child.stdin?.end(readFileSync(script))
    const said: string[] = []
    child.stdout?.on('data', (chunk) => said.push(String(chunk)))
    child.stderr?.on('data', (chunk) => said.push(String(chunk)))
    child.on('close', (code) => resolve({ code, said: said.join(''), calls: callsOf(root), root }))
  })
}

const settingsOf = (root: string): string[] =>
  readFileSync(join(root, DOCKER_TEST_APP_FOLDER, DOCKER_TEST_SETTINGS_FILE), 'utf8')
    .split(SERVER_FILE_LINE)
    .filter(Boolean)

afterEach(() => {
  for (const made of folders.splice(0)) rmSync(made, { recursive: true, force: true })
})

describe('the installer with Docker', () => {
  test('parses, names the product and the image as the config does, and carries the group of containers word for word', () => {
    const script = readFileSync(installer, 'utf8')
    expect(Bun.spawnSync(['bash', SETUP_TEST_SYNTAX_FLAG, installer]).exitCode).toBe(0)
    expect(script).toContain(`\nNAME=${PRODUCT_SLUG}\n`)
    expect(script).toContain(DOCKER_TEST_IMAGE_LINE)
    const start = script.indexOf(DOCKER_TEST_COMPOSE_OPEN) + DOCKER_TEST_COMPOSE_OPEN.length
    const carried = script.slice(start, script.indexOf(DOCKER_TEST_COMPOSE_CLOSE, start))
    expect(carried).toBe(readFileSync(group, 'utf8'))
  })

  test('installs Docker when it is missing, writes the group and its settings, starts it and ends with the setup page', async () => {
    const done = await walk({ args: [DOCKER_TEST_GIVEN], docker: false })
    expect(done.code).toBe(0)
    expect(done.calls.filter((line) => line.startsWith(DOCKER_TEST_CALLS.DOCKER_SCRIPT))).toHaveLength(1)
    expect(done.calls).toContain(DOCKER_TEST_CALLS.ENABLE)
    expect(done.calls).toContain(DOCKER_TEST_CALLS.PULL)
    expect(done.calls).toContain(DOCKER_TEST_CALLS.UP)
    expect(done.calls.indexOf(DOCKER_TEST_CALLS.PULL)).toBeLessThan(done.calls.indexOf(DOCKER_TEST_CALLS.UP))

    const app = join(done.root, DOCKER_TEST_APP_FOLDER)
    expect(readFileSync(join(app, DOCKER_TEST_GROUP_FILE), 'utf8')).toBe(readFileSync(group, 'utf8'))
    expect(settingsOf(done.root)).toEqual(DOCKER_TEST_FIRST_SETTINGS)
    const settings = statSync(join(app, DOCKER_TEST_SETTINGS_FILE))
    expect(settings.mode & SETUP_TEST_FILE_MODE_MASK).toBe(DOCKER_TEST_SETTINGS_MODE)

    const command = join(done.root, DOCKER_TEST_COMMAND_FILE)
    expect(statSync(command).mode & SERVER_SETUP_RUN_MODE).toBe(SERVER_SETUP_RUN_MODE)
    expect(readFileSync(command, 'utf8')).toContain(`cd '${app}'`)

    expect(done.said).toContain(`https://${DOCKER_TEST_HOST}`)
    expect(done.said).toContain(DOCKER_TEST_NO_OWNER)
    expect(done.said).toContain(DOCKER_TEST_SETUP_LINE)
    expect(done.said).toContain(DOCKER_TEST_SEND_LINE)
    expect(done.said).toContain(DOCKER_TEST_LAST_LINE)
  })

  test('ends with an error and names no address when the server never answers', async () => {
    const done = await walk({ args: [DOCKER_TEST_GIVEN], health: DOCKER_TEST_UNHEALTHY })
    expect(done.code).toBe(1)
    expect(done.said).toContain(SETUP_TEST_UNWELL_SAID)
    expect(done.said).not.toContain(SETUP_TEST_RUNNING_SAID)
    expect(done.said).not.toContain(DOCKER_TEST_SETUP_LINE)
    expect(existsSync(join(done.root, DOCKER_TEST_COMMAND_FILE))).toBe(true)
  })

  test('names only the platform when the image it runs is the first version, which has neither the engine nor the other service', async () => {
    const done = await walk({ args: [DOCKER_TEST_GIVEN], serves: DOCKER_TEST_FIRST_SERVER })
    expect(done.code).toBe(0)
    expect(done.said).toContain(DOCKER_TEST_FIRST_SEND_LINE)
    expect(done.said).not.toContain(DOCKER_TEST_SEND_LINE)
    expect(done.said).toContain(DOCKER_TEST_LAST_LINE)
  })

  test('names Cloudflare among the services once the image it runs can send through it', async () => {
    const walks = [SETUP_TEST_BEFORE_CLOUDFLARE, ...SETUP_TEST_SINCE_CLOUDFLARE].map((serves) =>
      walk({ args: [DOCKER_TEST_GIVEN], serves }),
    )
    const [before, ...since] = await Promise.all(walks)
    expect(before?.said).toContain(DOCKER_TEST_SEND_LINE)
    for (const { said } of since) expect(said).toContain(DOCKER_TEST_CLOUDFLARE_LINE)
  })

  test('reads itself whole before it runs, so under curl | bash a command that reads its input cannot eat the rest', async () => {
    const done = await walk({ args: [DOCKER_TEST_GIVEN], piped: true })
    expect(done.code).toBe(0)
    expect(done.said).toContain(DOCKER_TEST_SETUP_LINE)
    expect(done.said).toContain(DOCKER_TEST_LAST_LINE)
    expect(done.calls).toContain(DOCKER_TEST_CALLS.OWNER)
  })

  test('run again with no address, keeps its settings, leaves Docker alone and says nothing about an owner once there is one', async () => {
    const first = await walk({ args: [DOCKER_TEST_HOST], code: DOCKER_TEST_OWN_CODE, version: DOCKER_TEST_VERSION })
    expect(first.code).toBe(0)
    const again = await walk({ root: first.root, owned: true })
    expect(again.code).toBe(0)
    expect(again.calls.some((line) => line.startsWith(DOCKER_TEST_CALLS.DOCKER_SCRIPT))).toBe(false)
    expect(again.calls).toContain(DOCKER_TEST_CALLS.PULL)
    expect(again.calls).toContain(DOCKER_TEST_CALLS.UP)
    expect(again.said).not.toContain(DOCKER_TEST_NO_OWNER)
    expect(settingsOf(first.root)).toEqual(DOCKER_TEST_KEPT_SETTINGS)

    const renamed = await walk({ root: first.root, owned: true, args: [DOCKER_TEST_OTHER_HOST] })
    expect(renamed.code).toBe(0)
    expect(settingsOf(first.root)[0]).toBe(DOCKER_TEST_RENAMED_SETTING)
    expect(settingsOf(first.root)).toHaveLength(3)
  })

  test('refuses the example name, a name that is not a host and no name at all, before it touches anything', async () => {
    const example = await walk({ args: [DOCKER_TEST_EXAMPLE] })
    expect(example.code).toBe(1)
    expect(example.said).toContain(DOCKER_TEST_REFUSALS.EXAMPLE)
    expect(example.calls).toEqual([])

    for (const name of DOCKER_TEST_NOT_HOSTS) {
      const wrong = await walk({ args: [name] })
      expect(wrong.code).toBe(1)
      expect(wrong.said).toContain(DOCKER_TEST_REFUSALS.NOT_HOST)
      expect(wrong.calls).toEqual([])
    }

    const none = await walk()
    expect(none.code).toBe(1)
    expect(none.said).toContain(DOCKER_TEST_REFUSALS.NO_NAME)
    expect(existsSync(join(none.root, DOCKER_TEST_APP_FOLDER))).toBe(false)
  })

  test('refuses a setup code that is too short or that a shell could read, before it touches anything', async () => {
    const short = await walk({ args: [DOCKER_TEST_HOST], code: DOCKER_TEST_SHORT_CODE })
    expect(short.code).toBe(1)
    expect(short.said).toContain(DOCKER_TEST_REFUSALS.SHORT_CODE)
    expect(short.calls).toEqual([])

    const unsafe = await walk({ args: [DOCKER_TEST_HOST], code: DOCKER_TEST_UNSAFE_CODE })
    expect(unsafe.code).toBe(1)
    expect(unsafe.said).toContain(DOCKER_TEST_REFUSALS.UNSAFE_CODE)
    expect(unsafe.calls).toEqual([])
  })

  test('leaves ports 80 and 443 to another program on a new server, and a server set up without Docker alone', async () => {
    const taken = await walk({ args: [DOCKER_TEST_HOST], taken: DOCKER_TEST_TAKEN_PORT })
    expect(taken.code).toBe(1)
    expect(taken.said).toContain(DOCKER_TEST_REFUSALS.PORT)
    expect(taken.calls).not.toContain(DOCKER_TEST_CALLS.UP)

    const bare = await walk({ args: [DOCKER_TEST_HOST], bare: true })
    expect(bare.code).toBe(1)
    expect(bare.said).toContain(DOCKER_TEST_REFUSALS.BARE)
    expect(bare.calls).toEqual([])
  })

  test('tries Docker\'s script again while the package manager is busy, as it is at a first boot', async () => {
    const done = await walk({ args: [DOCKER_TEST_HOST], docker: false, busy: true })
    expect(done.code).toBe(0)
    const fetched = done.calls.filter((line) => line.startsWith(DOCKER_TEST_CALLS.DOCKER_SCRIPT))
    expect(fetched).toHaveLength(Number(DOCKER_TEST_BUSY_TRIES) + 1)
    expect(done.said).toContain(DOCKER_TEST_RETRY_SAID)
    expect(done.calls).toContain(DOCKER_TEST_CALLS.UP)
  })

  test('leaves a command that runs the server\'s own commands in its container and upgrades by pulling', async () => {
    const done = await walk({ args: [DOCKER_TEST_HOST], resolves: true })
    expect(done.code).toBe(0)
    const command = join(done.root, DOCKER_TEST_COMMAND_FILE)
    const env = {
      PATH: `${join(done.root, SETUP_TEST_STUBS_DIR)}:${SERVER_TEST_PATHS.TOOL_FOLDERS}`,
      CALLS: join(done.root, SETUP_TEST_CALLS_FILE),
    }
    rmSync(env.CALLS, { force: true })
    expect(Bun.spawnSync(['sh', command, ...DOCKER_TEST_PASSWORD_WORDS], { env, stdin: 'ignore' }).exitCode).toBe(0)
    expect(Bun.spawnSync(['sh', command, DOCKER_TEST_UPGRADE_WORD], { env, stdin: 'ignore' }).exitCode).toBe(0)
    expect(callsOf(done.root)).toEqual([
      DOCKER_TEST_CALLS.PASSWORD,
      DOCKER_TEST_CALLS.PULL,
      DOCKER_TEST_CALLS.UP,
      DOCKER_TEST_CALLS.PRUNE,
      DOCKER_TEST_CALLS.GROUP,
    ])
  })

  test('says after an upgrade what the group on the server lacks of the one in the image, and leaves the file as it is', async () => {
    const done = await walk({ args: [DOCKER_TEST_HOST], resolves: true })
    const held = join(done.root, DOCKER_TEST_APP_FOLDER, DOCKER_TEST_GROUP_FILE)
    const env = {
      PATH: `${join(done.root, SETUP_TEST_STUBS_DIR)}:${SERVER_TEST_PATHS.TOOL_FOLDERS}`,
      CALLS: join(done.root, SETUP_TEST_CALLS_FILE),
      SHIPS: group,
    }
    const upgraded = () =>
      Bun.spawnSync(['sh', join(done.root, DOCKER_TEST_COMMAND_FILE), DOCKER_TEST_UPGRADE_WORD], {
        env,
        stdin: 'ignore',
      })
    const current = upgraded()
    expect(current.exitCode).toBe(0)
    expect(current.stdout.toString()).toBe('')

    const older = readFileSync(held, 'utf8').replace(DOCKER_TEST_LATER_SETTING, '')
    writeFileSync(held, older)
    const said = upgraded()
    expect(said.exitCode).toBe(0)
    expect(said.stdout.toString()).toContain(`${DOCKER_TEST_GROUP_LACKS}\n${DOCKER_TEST_LATER_SETTING}`)
    expect(said.stdout.toString()).toContain(DOCKER_TEST_GROUP_ADVICE)
    expect(readFileSync(held, 'utf8')).toBe(older)
  })

  test('run again, writes the group anew and keeps the one before beside it when they differ', async () => {
    const done = await walk({ args: [DOCKER_TEST_HOST], owned: true })
    const app = join(done.root, DOCKER_TEST_APP_FOLDER)
    const same = await walk({ root: done.root, owned: true })
    expect(same.said).not.toContain(DOCKER_TEST_OWN_GROUP_FILE)
    expect(existsSync(join(app, DOCKER_TEST_FORMER_GROUP_FILE))).toBe(false)

    const changed = readFileSync(group, 'utf8').replace(DOCKER_TEST_LATER_SETTING, '')
    writeFileSync(join(app, DOCKER_TEST_GROUP_FILE), changed)
    const again = await walk({ root: done.root, owned: true })
    expect(again.code).toBe(0)
    expect(again.said).toContain(DOCKER_TEST_OWN_GROUP_FILE)
    expect(readFileSync(join(app, DOCKER_TEST_GROUP_FILE), 'utf8')).toBe(readFileSync(group, 'utf8'))
    expect(readFileSync(join(app, DOCKER_TEST_FORMER_GROUP_FILE), 'utf8')).toBe(changed)
  })
})

describe('the first-boot file with Docker', () => {
  test('is the installer with the address on its third line and the code on its fourth, and takes no arguments', async () => {
    const written = readFileSync(firstBoot, 'utf8')
    expect(written).toBe(firstBootScript(readFileSync(installer, 'utf8')))
    const lines = written.split(SERVER_FILE_LINE)
    expect(lines[SERVER_FIRST_BOOT_HEAD_LINES]).toBe(SERVER_FIRST_BOOT_LINE)
    expect(lines[SERVER_FIRST_BOOT_HEAD_LINES + 1]).toBe(SERVER_FIRST_BOOT_CODE_LINE)
    expect(Bun.spawnSync(['bash', SETUP_TEST_SYNTAX_FLAG, firstBoot]).exitCode).toBe(0)

    const untouched = await walk({ file: firstBoot })
    expect(untouched.code).toBe(1)
    expect(untouched.said).toContain(DOCKER_TEST_REFUSALS.EXAMPLE)
    expect(untouched.calls).toEqual([])

    const copy = join(folder(), SETUP_TEST_COPY_FILE)
    writeFileSync(
      copy,
      written
        .replace(SERVER_FIRST_BOOT_ADDRESS, DOCKER_TEST_FIRST_BOOT_URL)
        .replace(SERVER_FIRST_BOOT_CODE_LINE, `${SERVER_FIRST_BOOT_CODE_LINE}${DOCKER_TEST_OWN_CODE}`),
    )
    const filled = await walk({ file: copy, docker: false, busy: true })
    expect(filled.code).toBe(0)
    expect(filled.said).not.toContain(SERVER_TEST_PATHS.TERMINAL)
    expect(filled.calls).toContain(DOCKER_TEST_CALLS.UP)
    expect(settingsOf(filled.root)).toEqual(DOCKER_TEST_FIRST_BOOT_SETTINGS)
  })
})
