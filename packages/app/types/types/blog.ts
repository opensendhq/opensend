import type { BlogAuthorIds, BlogCoverScenes } from '@/types/interfaces/blog'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
import type { ComponentType } from 'react'

export type BlogAuthorId = BlogAuthorIds[keyof BlogAuthorIds]

export type BlogCoverScene = BlogCoverScenes[keyof BlogCoverScenes]

export type BlogCoverIcon = ComponentType<ToneIconProps>
