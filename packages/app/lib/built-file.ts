import { TEMPLATE_CODE_BUILD_FOLDER } from '@/constants/templates-code'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const builtFile = (path: string): Promise<string> =>
  readFile(join(TEMPLATE_CODE_BUILD_FOLDER, path), 'utf8')
