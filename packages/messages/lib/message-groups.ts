import type { MessageGroup, PackedMessages, ParsedMessageModule } from '#messages/types/interfaces/i18n'
import {
  MESSAGE_DECLARATION_LINE,
  MESSAGE_EXPORT_LINE,
  MESSAGE_GROUP_DEPTH,
  MESSAGE_GROUP_FILE_PREFIX,
  MESSAGE_GROUP_MIN_SIZE,
  MESSAGE_INDEX_EXPORT,
  MESSAGE_LINE_COMMENT_PREFIX,
  MESSAGE_MODULE_UNSAFE_CHARS,
  MESSAGE_NAMED_IMPORT,
  MESSAGE_NAMESPACE_IMPORT,
} from '#messages/constants/i18n'

export const messageGroupKey = (key: string): string =>
  key.split('.').slice(0, MESSAGE_GROUP_DEPTH).join('.')

const messageArea = (key: string): string => key.split('.')[0] ?? key

export const messageIndexFiles = (index: string): string[] =>
  [...index.matchAll(MESSAGE_INDEX_EXPORT)].map((match) => match[1] ?? '')

export const parseMessageModule = (source: string, file: string): ParsedMessageModule => {
  const imports: string[] = []
  const declared: string[] = []
  const body: string[] = []
  let key: string | null = null

  for (const line of source.split('\n')) {
    if (line.startsWith(MESSAGE_LINE_COMMENT_PREFIX)) continue
    if (line.startsWith('import ')) {
      imports.push(line)
      continue
    }
    const declaration = MESSAGE_DECLARATION_LINE.exec(line)
    if (declaration?.[1]) declared.push(declaration[1])
    const exported = MESSAGE_EXPORT_LINE.exec(line)
    if (exported?.[2]) {
      if (key !== null) throw new Error(`message module ${file} exports more than one message`)
      key = exported[2]
    }
    body.push(line)
  }

  if (key === null) throw new Error(`message module ${file} exports no message`)
  return { file, key, imports, declared, body: body.join('\n').trim() }
}

const groupFileName = (key: string, taken: Set<string>): string => {
  const safeKey = key.toLowerCase().replace(MESSAGE_MODULE_UNSAFE_CHARS, '_')
  const base = `${MESSAGE_GROUP_FILE_PREFIX}${safeKey}`
  let name = base
  for (let suffix = 2; taken.has(name); suffix++) name = `${base}_${suffix}`
  taken.add(name)
  return `${name}.js`
}

export const groupMessageModules = (modules: ParsedMessageModule[]): MessageGroup[] => {
  const byKey = new Map<string, ParsedMessageModule[]>()
  for (const parsed of modules) {
    const key = messageGroupKey(parsed.key)
    const members = byKey.get(key)
    if (members) members.push(parsed)
    else byKey.set(key, [parsed])
  }

  const packed: PackedMessages[] = []
  let open: PackedMessages | null = null
  for (const key of [...byKey.keys()].sort()) {
    const members = byKey.get(key) ?? []
    if (members.length >= MESSAGE_GROUP_MIN_SIZE) {
      packed.push({ key, modules: members })
      continue
    }
    if (
      !open ||
      messageArea(open.key) !== messageArea(key) ||
      open.modules.length >= MESSAGE_GROUP_MIN_SIZE
    ) {
      open = { key, modules: [] }
      packed.push(open)
    }
    open.modules.push(...members)
  }

  const taken = new Set<string>()
  return packed.map((group) => ({ ...group, file: groupFileName(group.key, taken) }))
}

const importLines = (group: MessageGroup): string[] => {
  const named = new Map<string, Set<string>>()
  const namespaces = new Map<string, string>()

  for (const parsed of group.modules) {
    for (const line of parsed.imports) {
      const names = MESSAGE_NAMED_IMPORT.exec(line)
      if (names?.[1] && names[2]) {
        const bucket = named.get(names[2]) ?? new Set<string>()
        for (const name of names[1].split(',')) bucket.add(name.trim())
        named.set(names[2], bucket)
        continue
      }
      const namespace = MESSAGE_NAMESPACE_IMPORT.exec(line)
      if (namespace?.[1] && namespace[2]) {
        const held = namespaces.get(namespace[1])
        if (held && held !== namespace[2]) {
          throw new Error(`message group ${group.key} imports ${namespace[1]} from two modules`)
        }
        namespaces.set(namespace[1], namespace[2])
        continue
      }
      throw new Error(`message module ${parsed.file} has an import the grouping cannot merge`)
    }
  }

  const locals = new Set<string>([
    ...namespaces.keys(),
    ...[...named.values()].flatMap((set) => [...set]),
  ])
  const declared = new Set<string>()
  for (const parsed of group.modules) {
    for (const name of parsed.declared) {
      if (declared.has(name) || locals.has(name)) {
        throw new Error(`message group ${group.key} declares ${name} twice`)
      }
      declared.add(name)
    }
  }

  return [
    ...[...named.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([source, names]) => `import { ${[...names].sort().join(', ')} } from '${source}'`),
    ...[...namespaces.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([local, source]) => `import * as ${local} from '${source}'`),
  ]
}

export const renderMessageGroup = (group: MessageGroup): string => {
  const bodies = group.modules.map((parsed) => parsed.body).join('\n\n')
  return [...importLines(group), '', bodies, ''].join('\n')
}

export const renderMessageIndex = (groups: MessageGroup[]): string =>
  `${groups.map((group) => `export * from './${group.file}'`).join('\n')}\n`
