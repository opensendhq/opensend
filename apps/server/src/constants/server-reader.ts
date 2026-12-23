export const SERVER_READER_LANES: number = 1

export const SERVER_READER_WAITING_MAX: number = 8

export const SERVER_READER_MS: number = 15_000

export const SERVER_READER_MEMORY_BYTES: number = 400 * 1024 * 1024

export const SERVER_READER_WATCH_MS: number = 10

export const SERVER_READER_KILL: NodeJS.Signals = 'SIGKILL'

export const SERVER_READER_FLAGS: string[] = ['--no-install']

export const SERVER_READER_LINUX: string = 'linux'

export const SERVER_READER_RESIDENT: RegExp = /^VmRSS:\s+(\d+) kB$/m

export const SERVER_READER_KILOBYTE: number = 1024

export const serverReaderSizeWords = (pid: number): string[] => ['ps', '-o', 'rss=', '-p', String(pid)]
