export const WEB_DEV_PORTS: number[] = [1111, 5555, 7777]

export const DEV_SERVER_PROBE_MS: number = 250

export const DEV_SERVER_PROBE_HOSTS: string[] = ['127.0.0.1', '::1']

export const COMPILE_FORCE_VARIABLE: string = 'FORCE_COMPILE_MESSAGES'

export const MESSAGE_GROUP_DEPTH: number = 2

export const MESSAGE_GROUP_MIN_SIZE: number = 40

export const MESSAGE_GROUP_FILE_PREFIX: string = '_group_'

export const MESSAGE_LINE_COMMENT_PREFIX: string = '//'

export const MESSAGE_EXPORT_LINE: RegExp = /^export \{ ([A-Za-z0-9_$]+) as "([^"]+)" \}$/

export const MESSAGE_DECLARATION_LINE: RegExp = /^const ([A-Za-z0-9_$]+) =/

export const MESSAGE_NAMED_IMPORT: RegExp = /^import \{ ([^}]+) \} from '([^']+)';?$/

export const MESSAGE_NAMESPACE_IMPORT: RegExp = /^import \* as ([A-Za-z0-9_$]+) from '([^']+)';?$/

export const MESSAGE_INDEX_EXPORT: RegExp = /^export \* from '\.\/([^']+)'$/gm

export const MESSAGE_MODULE_UNSAFE_CHARS: RegExp = /[^a-z0-9]+/g

export const MESSAGE_SERVER_COMPILE_PREFIX: string = 'paraglide-server-'
