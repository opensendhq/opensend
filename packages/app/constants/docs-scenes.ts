import type { DocsSceneMarks, DocsScenes } from '@/types/interfaces/docs'
import type { DocsScene } from '@/types/types/docs'
import { m } from '@repo/messages/paraglide/messages'

export const DOCS_SCENES: DocsScenes = {
  DOMAINS: 'domains',
  DOMAIN_ADD: 'domain-add',
  DOMAIN_PENDING: 'domain-pending',
  DOMAIN_VERIFIED: 'domain-verified',
}

export const DOCS_SCENE_MARKS: DocsSceneMarks = {
  ADD_DOMAIN: 'add-domain',
  CREATE_SUBMIT: 'create-submit',
  DNS_RECORDS: 'dns-records',
  CHECK_DOMAIN: 'check-domain',
}

export const DOCS_SCENE_LABELS: Record<DocsScene, () => string> = {
  [DOCS_SCENES.DOMAINS]: () => m['docs.scenes.domains'](),
  [DOCS_SCENES.DOMAIN_ADD]: () => m['docs.scenes.domainAdd'](),
  [DOCS_SCENES.DOMAIN_PENDING]: () => m['docs.scenes.domainPending'](),
  [DOCS_SCENES.DOMAIN_VERIFIED]: () => m['docs.scenes.domainVerified'](),
}

export const DOCS_SCENE_DOMAIN: string = 'mail.example.com'

export const DOCS_SCENE_FIELD_VALUES: Record<string, string> = { domain: DOCS_SCENE_DOMAIN }

export const DOCS_SCENE_VALUE_COLUMN: string = 'value'

export const DOCS_WALKTHROUGH_CLASS: string = 'bg-border grid gap-px border'

export const DOCS_WALKTHROUGH_STAGE_CLASS: string = 'p-3 sm:p-5'

export const DOCS_WALKTHROUGH_PLATE_CLASS: string = 'p-3 sm:px-6 sm:pb-6 sm:pt-14'

export const DOCS_WALKTHROUGH_PICTURE_CLASS: string =
  'min-w-0 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300'

export const DOCS_SCENE_WINDOW_CLASS: string = 'bg-background relative h-[320px] sm:h-[380px]'

export const DOCS_SCENE_PAGE_CLASS: string = 'px-5 py-6 md:px-6'

export const DOCS_SCENE_SCRIM_CLASS: string =
  'absolute inset-0 z-10 flex items-start justify-center bg-black/40 px-4 pt-6 sm:pt-8'

export const DOCS_SCENE_DIALOG_CLASS: string = 'w-full max-w-[420px]'

export const DOCS_WALKTHROUGH_MARK_CLASS: string = 'relative inline-flex min-w-0 max-w-full'

export const DOCS_WALKTHROUGH_BLOCK_MARK_CLASS: string = 'flex w-full flex-col'

export const DOCS_SCENE_MARK_SELECTOR: string = '[data-docs-mark]'

export const DOCS_SCENE_SCROLL_MARGIN: number = 20

export const DOCS_WALKTHROUGH_RING_CLASS: string =
  'border-foreground pointer-events-none absolute -inset-[5px] rounded-xl border-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-90 motion-safe:duration-300'

export const DOCS_WALKTHROUGH_BADGE_CLASS: string =
  'bg-foreground text-background pointer-events-none absolute -right-3 -top-3 z-10 grid size-5 place-items-center font-mono text-[11px] font-medium tabular-nums motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-50 motion-safe:duration-300'
