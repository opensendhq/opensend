import type {
  DocsBlockKinds,
  DocsCodeBlock,
  DocsFaces,
  DocsFieldPlaces,
  DocsListBlock,
  DocsNoteBlock,
  DocsSamplesBlock,
  DocsSceneFocus,
  DocsSceneMarks,
  DocsScenes,
  DocsSearchKinds,
  DocsStepsBlock,
  DocsSurfaces,
  DocsTableBlock,
  DocsTabs,
  DocsTesterAuths,
  DocsTextBlock,
  DocsViewBlock,
  DocsViews,
  DocsWalkthroughBlock,
} from '@/types/interfaces/docs'

export type DocsBlockKind = DocsBlockKinds[keyof DocsBlockKinds]

export type DocsView = DocsViews[keyof DocsViews]

export type DocsSurface = DocsSurfaces[keyof DocsSurfaces]

export type DocsTab = DocsTabs[keyof DocsTabs]

export type DocsFace = DocsFaces[keyof DocsFaces]

export type DocsFieldPlace = DocsFieldPlaces[keyof DocsFieldPlaces]

export type DocsSearchKind = DocsSearchKinds[keyof DocsSearchKinds]

export type DocsTesterAuth = DocsTesterAuths[keyof DocsTesterAuths]

export type DocsScene = DocsScenes[keyof DocsScenes]

export type DocsSceneMark = DocsSceneMarks[keyof DocsSceneMarks]

export type DocsSceneDomainsProps = DocsSceneFocus

export type DocsSceneDomainsPageProps = DocsSceneFocus

export type DocsSceneDomainAddProps = DocsSceneFocus

export type DocsBlock =
  | DocsTextBlock
  | DocsListBlock
  | DocsStepsBlock
  | DocsCodeBlock
  | DocsSamplesBlock
  | DocsNoteBlock
  | DocsTableBlock
  | DocsViewBlock
  | DocsWalkthroughBlock
