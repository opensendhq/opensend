import { PRODUCT_SLUG } from '#api/constants/product-config'
import type { ChatgptHintReasons } from '#api/types/interfaces/chatgpt-plugin'

export const CHATGPT_PLUGIN_FOLDER: string = '../../../plugins/chatgpt'

export const CHATGPT_PLUGIN_MANIFEST: string = 'plugin.json'

export const CHATGPT_PLUGIN_SERVERS: string = 'mcp.json'

export const CHATGPT_PLUGIN_SKILL: string = 'skills/work-with-email/SKILL.md'

export const CHATGPT_PLUGIN_FILES: string[] = [
  CHATGPT_PLUGIN_MANIFEST,
  CHATGPT_PLUGIN_SERVERS,
  'assets/logo.png',
  CHATGPT_PLUGIN_SKILL,
]

export const CHATGPT_PLUGIN_ZIP: string = `${PRODUCT_SLUG}-chatgpt-plugin.zip`

export const CHATGPT_PLUGIN_ZIP_COMMAND: string[] = ['zip', '-q', '-X']

export const CHATGPT_PLUGIN_REASONS: string = 'tool-justifications.md'

export const CHATGPT_PLUGIN_REASONS_TITLE: string = '# Why each tool has its hints'

export const CHATGPT_PLUGIN_USAGE: string =
  'Name the folder to write to, such as: bun run chatgpt:plugin ~/Desktop'

export const CHATGPT_HINT_REASONS: ChatgptHintReasons = {
  READS: 'It only reads and changes nothing in the workspace.',
  WRITES: 'It changes something in the workspace.',
  SENDS: 'It can send real email or start what sends it, and an email that was sent cannot be taken back.',
  REMOVES: 'It removes or stops something that exists, and most of that does not come back.',
  REPLACES: 'It replaces, starts or stops something that exists.',
  ADDS: 'It only adds something new and leaves everything that exists as it is.',
  REACHES:
    'It reaches beyond the workspace: the people who get email or see a topic, a DNS provider, the public DNS or an address on the internet.',
  STAYS: 'It stays inside the workspace the person chose.',
}
