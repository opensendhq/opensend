import { win32 } from 'node:path'
import {
  CLI_DEFAULT_OPENER,
  CLI_OPENERS,
  CLI_WINDOWS,
  CLI_WINDOWS_FOLDER,
  CLI_WINDOWS_OPENER,
  CLI_WINDOWS_OPENER_ARGUMENT,
} from '#cli/constants/cli'
import type { CliIo } from '#cli/types/interfaces/cli'

export const openerFor = (platform: string, env: CliIo['env']): string[] =>
  platform === CLI_WINDOWS
    ? [
        win32.join(env.SystemRoot || CLI_WINDOWS_FOLDER, ...CLI_WINDOWS_OPENER),
        CLI_WINDOWS_OPENER_ARGUMENT,
      ]
    : (CLI_OPENERS[platform] ?? CLI_DEFAULT_OPENER)
