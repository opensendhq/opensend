export const TOKEN_INPUT_SEPARATOR: RegExp = /[,;\s]/

export const TOKEN_INPUT_COMMIT_KEYS: string[] = ['Enter', 'Tab']

export const TOKEN_INPUT_CLASS: string =
  'flex min-h-[calc(2rem+var(--control-grow))] w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 text-sm data-disabled:cursor-default data-disabled:opacity-50'

export const TOKEN_INPUT_TOKEN_CLASS: string =
  'border-gray-a5 bg-gray-a3 text-foreground inline-flex h-[calc(1.5rem+var(--control-grow))] max-w-full min-w-0 items-center gap-1 rounded-full border px-2.5 text-caption'

export const TOKEN_INPUT_FIELD_CLASS: string =
  'placeholder:text-muted-foreground aria-invalid:text-destructive h-[calc(1.5rem+var(--control-grow))] min-w-32 flex-1 bg-transparent text-base outline-none disabled:cursor-default md:pointer-fine:text-sm'
