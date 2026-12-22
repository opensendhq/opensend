import type {
  IconTileSizes,
  PropertyListVariants,
  TimelineTones,
} from '#ui/types/interfaces/shell'

export type TimelineTone = TimelineTones[keyof TimelineTones]

export type IconTileTone = TimelineTones[keyof TimelineTones]

export type IconTileSize = IconTileSizes[keyof IconTileSizes]

export type PropertyListVariant = PropertyListVariants[keyof PropertyListVariants]
