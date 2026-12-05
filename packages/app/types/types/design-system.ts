import type {
  DesignSystemGroupIds,
  DesignSystemPageIds,
} from '@/types/interfaces/design-system'

export type DesignSystemPageId = DesignSystemPageIds[keyof DesignSystemPageIds]

export type DesignSystemGroupId = DesignSystemGroupIds[keyof DesignSystemGroupIds]
