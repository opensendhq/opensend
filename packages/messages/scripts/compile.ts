import {
  COMPILE_FORCE_VARIABLE,
  DEV_SERVER_PROBE_HOSTS,
  DEV_SERVER_PROBE_MS,
  MESSAGE_SERVER_COMPILE_PREFIX,
  WEB_DEV_PORTS,
} from '#messages/constants/i18n'
import { compile } from '@inlang/paraglide-js'
import { basename, dirname, join } from 'node:path'
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import {
  groupMessageModules,
  messageIndexFiles,
  parseMessageModule,
  renderMessageGroup,
  renderMessageIndex,
} from '#messages/lib/message-groups'
import { fileURLToPath } from 'node:url'
import { connect } from 'node:net'
import { MESSAGE_PATHS } from '#messages/constants/message-paths'

const appDir = join(dirname(fileURLToPath(import.meta.url)), '..')

const listeningOn = (host: string, port: number): Promise<boolean> =>
  new Promise((resolve) => {
    const socket = connect({ port, host })
    const settle = (listening: boolean) => {
      socket.destroy()
      resolve(listening)
    }
    socket.setTimeout(DEV_SERVER_PROBE_MS)
    socket.once('connect', () => settle(true))
    socket.once('timeout', () => settle(false))
    socket.once('error', () => settle(false))
  })

const devServerPort = async (): Promise<number | null> => {
  const probes = WEB_DEV_PORTS.flatMap((port) =>
    DEV_SERVER_PROBE_HOSTS.map(async (host) => ((await listeningOn(host, port)) ? port : null)),
  )
  return (await Promise.all(probes)).find((port) => port !== null) ?? null
}

const busyPort = process.env[COMPILE_FORCE_VARIABLE] === '1' ? null : await devServerPort()

if (busyPort !== null) {
  console.error(
    `paraglide: SKIPPED, nothing was compiled. A dev server is listening on ${busyPort}, and rewriting ` +
      `packages/messages/paraglide under it leaves it answering with errors until it is restarted. Stop it ` +
      `first, or set ${COMPILE_FORCE_VARIABLE}=1 to compile anyway and restart it afterwards.`,
  )
  process.exit(0)
}

const project = join(appDir, MESSAGE_PATHS.INLANG_PROJECT)

await compile({
  project,
  outdir: join(appDir, MESSAGE_PATHS.PARAGLIDE_DIR),
  strategy: ['baseLocale'],
  outputStructure: 'message-modules',
  includeEslintDisableComment: false,
  emitReadme: false,
})

const messagesDir = join(appDir, MESSAGE_PATHS.PARAGLIDE_MESSAGES_DIR)
const indexPath = join(messagesDir, MESSAGE_PATHS.PARAGLIDE_MESSAGES_INDEX_FILE)
const files = messageIndexFiles(await readFile(indexPath, 'utf8'))
const modules = await Promise.all(
  files.map(async (file) =>
    parseMessageModule(await readFile(join(messagesDir, file), 'utf8'), file),
  ),
)
const groups = groupMessageModules(modules)
const present = new Set(await readdir(messagesDir))
const clashing = groups.find((group) => present.has(group.file))
if (clashing) {
  throw new Error(`paraglide: ${clashing.file} already exists, so the messages cannot be grouped`)
}

await Promise.all(
  groups.map((group) => writeFile(join(messagesDir, group.file), renderMessageGroup(group))),
)
await writeFile(indexPath, renderMessageIndex(groups))
await Promise.all(files.map((file) => rm(join(messagesDir, file))))

const serverOutdir = await mkdtemp(join(tmpdir(), MESSAGE_SERVER_COMPILE_PREFIX))
try {
  await compile({
    project,
    outdir: serverOutdir,
    strategy: ['baseLocale'],
    outputStructure: 'locale-modules',
    includeEslintDisableComment: false,
    emitReadme: false,
  })

  const messagesFolder = `./${basename(MESSAGE_PATHS.PARAGLIDE_MESSAGES_DIR)}/`
  const serverFolder = `./${basename(MESSAGE_PATHS.PARAGLIDE_SERVER_MESSAGES_DIR)}/`
  const entry = await readFile(join(serverOutdir, basename(MESSAGE_PATHS.PARAGLIDE_MESSAGES_MODULE)), 'utf8')
  const serverEntry = entry.replaceAll(messagesFolder, serverFolder)
  if (serverEntry === entry) {
    throw new Error(`paraglide: the server messages entry never imports ${messagesFolder}`)
  }

  const serverMessagesDir = join(appDir, MESSAGE_PATHS.PARAGLIDE_SERVER_MESSAGES_DIR)
  await rm(serverMessagesDir, { recursive: true, force: true })
  await cp(join(serverOutdir, basename(MESSAGE_PATHS.PARAGLIDE_MESSAGES_DIR)), serverMessagesDir, {
    recursive: true,
  })
  await writeFile(join(appDir, MESSAGE_PATHS.PARAGLIDE_SERVER_MESSAGES_MODULE), serverEntry)
} finally {
  await rm(serverOutdir, { recursive: true, force: true })
}

console.log(
  `paraglide: ${modules.length} messages compiled into ${groups.length} groups, and into one module for the server build`,
)
