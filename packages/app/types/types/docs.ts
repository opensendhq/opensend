import type {
  DocsBlockKinds,
  DocsCodeBlock,
  DocsFaces,
  DocsFieldPlaces,
  DocsListBlock,
  DocsNoteBlock,
  DocsSamplesBlock,
  DocsSearchKinds,
  DocsStepsBlock,
  DocsSurfaces,
  DocsTableBlock,
  DocsTabs,
  DocsTesterAuths,
  DocsTextBlock,
  DocsViewBlock,
  DocsViews,
} from '@/types/interfaces/docs'

export type DocsBlockKind = DocsBlockKinds[keyof DocsBlockKinds]

export type DocsView = DocsViews[keyof DocsViews]

export type DocsSurface = DocsSurfaces[keyof DocsSurfaces]

export type DocsTab = DocsTabs[keyof DocsTabs]

export type DocsFace = DocsFaces[keyof DocsFaces]

export type DocsFieldPlace = DocsFieldPlaces[keyof DocsFieldPlaces]

export type DocsSearchKind = DocsSearchKinds[keyof DocsSearchKinds]

export type DocsTesterAuth = DocsTesterAuths[keyof DocsTesterAuths]

export type DocsBlock =
  | DocsTextBlock
  | DocsListBlock
  | DocsStepsBlock
  | DocsCodeBlock
  | DocsSamplesBlock
  | DocsNoteBlock
  | DocsTableBlock
  | DocsViewBlock
