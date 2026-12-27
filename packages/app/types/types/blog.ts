import type {
  BlogAuthorIds,
  BlogCoverScenes,
  BlogPost,
  BlogTagIds,
  BlogTopicIds,
} from '@/types/interfaces/blog'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
import type { ComponentType } from 'react'

export type BlogAuthorId = BlogAuthorIds[keyof BlogAuthorIds]

export type BlogTopicId = BlogTopicIds[keyof BlogTopicIds]

export type BlogPostTopics = [BlogTopicId, ...BlogTopicId[]]

export type BlogTagId = BlogTagIds[keyof BlogTagIds]

export type BlogPostTags = [BlogTagId, ...BlogTagId[]]

export type BlogCoverScene = BlogCoverScenes[keyof BlogCoverScenes]

export type BlogCoverIcon = ComponentType<ToneIconProps>

export type BlogPostLoader = () => Promise<BlogPost>
