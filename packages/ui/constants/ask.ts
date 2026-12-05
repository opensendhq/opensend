import type { AskRoles } from '#ui/types/interfaces/ask'

export const ASK_ROLES: AskRoles = {
  USER: 'user',
  ASSISTANT: 'assistant',
}

export const ASK_PANEL_CLASS: string =
  'bg-sidebar text-sidebar-foreground @container flex h-full min-h-0 w-full min-w-0 flex-col'

export const ASK_COLUMN_CLASS: string = 'mx-auto w-full max-w-3xl'

export const ASK_SHORTCUT_KEY_PATTERN: RegExp = /^[1-9]$/

export const ASK_COMPOSER_CLASS: string =
  'bg-card focus-within:border-gray-a8 rounded-area flex flex-col border transition-hover'

export const ASK_CHIP_CLASS: string =
  'text-muted-foreground bg-gray-a3 flex h-6 max-w-40 items-center gap-1.5 rounded-md border pl-2 pr-1 text-xs'

export const ASK_CONTEXT_CLASS: string =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring aria-pressed:bg-gray-a3 aria-pressed:text-foreground flex h-7 max-w-32 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-transparent px-2 text-xs font-medium outline-none transition-hover focus-visible:ring-2 aria-pressed:border-gray-a5 [&_svg]:size-3.5 [&_svg]:shrink-0'

export const ASK_USER_BUBBLE_CLASS: string =
  'bg-card text-foreground max-w-[85%] rounded-2xl rounded-br-md border px-3 py-2 text-sm leading-5 [overflow-wrap:anywhere]'

export const ASK_ASSISTANT_BODY_CLASS: string =
  'text-foreground min-w-0 flex-1 space-y-3 pt-0.5 text-sm leading-5 [overflow-wrap:anywhere]'

export const ASK_PROMPT_SELECTOR: string = '[data-ask-prompt]'
