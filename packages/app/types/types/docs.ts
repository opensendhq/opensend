import type {
  DocsBlockKinds,
  DocsCodeBlock,
  DocsConnectionsSections,
  DocsFaces,
  DocsFieldPlaces,
  DocsListBlock,
  DocsNoteBlock,
  DocsPage,
  DocsSamplesBlock,
  DocsSceneFocus,
  DocsSceneMarks,
  DocsScenes,
  DocsSearchKinds,
  DocsSearchSection,
  DocsStepsBlock,
  DocsSurfaces,
  DocsTableBlock,
  DocsTabs,
  DocsTallyBlock,
  DocsTesterAuths,
  DocsTextBlock,
  DocsViewBlock,
  DocsViews,
  DocsWalkthroughBlock,
  DocsWalkthroughPictureProps,
} from '@/types/interfaces/docs'
import type { ComponentType, LazyExoticComponent } from 'react'

export type DocsPageLoader = () => Promise<DocsPage>

export type DocsSearchResults = (query: string) => DocsSearchSection[]

export type DocsBlockKind = DocsBlockKinds[keyof DocsBlockKinds]

export type DocsConnectionsSection = DocsConnectionsSections[keyof DocsConnectionsSections]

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

export type DocsSceneDomainProps = DocsWalkthroughPictureProps

export type DocsSceneApiKeysPageProps = DocsSceneFocus

export type DocsSceneApiKeysProps = DocsWalkthroughPictureProps

export type DocsSceneEmailsProps = DocsWalkthroughPictureProps

export type DocsSceneEmailProps = DocsWalkthroughPictureProps

export type DocsSceneReceivedProps = DocsWalkthroughPictureProps

export type DocsSceneReceivedEmailProps = DocsWalkthroughPictureProps

export type DocsSceneSuppressedProps = DocsWalkthroughPictureProps

export type DocsSceneWebhooksProps = DocsWalkthroughPictureProps

export type DocsSceneTemplatesProps = DocsWalkthroughPictureProps

export type DocsSceneTemplateProps = DocsWalkthroughPictureProps

export type DocsSceneAudiencesProps = DocsWalkthroughPictureProps

export type DocsSceneAudienceProps = DocsWalkthroughPictureProps

export type DocsSceneBroadcastsProps = DocsWalkthroughPictureProps

export type DocsSceneBroadcastProps = DocsWalkthroughPictureProps

export type DocsSceneAutomationsProps = DocsWalkthroughPictureProps

export type DocsSceneAutomationProps = DocsWalkthroughPictureProps

export type DocsSceneImportProps = DocsWalkthroughPictureProps

export type DocsSceneAuthorizeProps = DocsWalkthroughPictureProps

export type DocsSceneSetupProps = DocsWalkthroughPictureProps

export type DocsSceneLogsProps = DocsWalkthroughPictureProps

export type DocsSceneTeamProps = DocsWalkthroughPictureProps

export type DocsSceneTwoFactorProps = DocsWalkthroughPictureProps

export type DocsScenePeopleProps = DocsWalkthroughPictureProps

export type DocsSceneEventsProps = DocsWalkthroughPictureProps

export type DocsSceneApiKeyEnrollProps = DocsWalkthroughPictureProps

export type DocsSceneUsageProps = DocsWalkthroughPictureProps

export type DocsSceneApiKeyRevokeProps = DocsWalkthroughPictureProps

export type DocsSceneServerProps = DocsWalkthroughPictureProps

export type DocsSceneAskProps = DocsWalkthroughPictureProps

export type DocsSceneUnsubscribeProps = DocsWalkthroughPictureProps

export type DocsSceneAutomationStepProps = DocsWalkthroughPictureProps

export type DocsSceneInboxesPageProps = DocsSceneFocus

export type DocsSceneInboxesProps = DocsWalkthroughPictureProps

export type DocsSceneInboxProps = DocsWalkthroughPictureProps

export type DocsSceneInboxAgentProps = DocsWalkthroughPictureProps

export type DocsSceneThreadProps = DocsWalkthroughPictureProps

export type DocsSceneView = ComponentType<DocsWalkthroughPictureProps>

export type DocsScenePicture = LazyExoticComponent<DocsSceneView>

export type DocsScenePictures = Record<DocsScene, DocsScenePicture>

export type DocsBlock =
  | DocsTextBlock
  | DocsListBlock
  | DocsStepsBlock
  | DocsCodeBlock
  | DocsSamplesBlock
  | DocsNoteBlock
  | DocsTableBlock
  | DocsTallyBlock
  | DocsViewBlock
  | DocsWalkthroughBlock

export type DocsMarkdown = (origin: string) => string | Promise<string>

export type DocsViewTableFile = typeof import('@/components/docs/docs-view-table')
