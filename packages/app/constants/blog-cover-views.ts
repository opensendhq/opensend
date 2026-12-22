import { BlogCoverBars } from '@/components/blog/blog-cover-bars'
import { BlogCoverCode } from '@/components/blog/blog-cover-code'
import { BlogCoverGrid } from '@/components/blog/blog-cover-grid'
import { BlogCoverHub } from '@/components/blog/blog-cover-hub'
import { BlogCoverLanes } from '@/components/blog/blog-cover-lanes'
import { BlogCoverLine } from '@/components/blog/blog-cover-line'
import { BlogCoverStack } from '@/components/blog/blog-cover-stack'
import { BlogCoverSwap } from '@/components/blog/blog-cover-swap'
import { BlogCoverTally } from '@/components/blog/blog-cover-tally'
import { BlogCoverWindow } from '@/components/blog/blog-cover-window'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import type { BlogCoverScene } from '@/types/types/blog'
import type { ComponentType } from 'react'

export const BLOG_COVER_VIEWS: Record<BlogCoverScene, ComponentType<BlogCoverSceneProps>> = {
  [BLOG_COVER_SCENES.BARS]: BlogCoverBars,
  [BLOG_COVER_SCENES.CODE]: BlogCoverCode,
  [BLOG_COVER_SCENES.GRID]: BlogCoverGrid,
  [BLOG_COVER_SCENES.HUB]: BlogCoverHub,
  [BLOG_COVER_SCENES.LANES]: BlogCoverLanes,
  [BLOG_COVER_SCENES.LINE]: BlogCoverLine,
  [BLOG_COVER_SCENES.STACK]: BlogCoverStack,
  [BLOG_COVER_SCENES.SWAP]: BlogCoverSwap,
  [BLOG_COVER_SCENES.TALLY]: BlogCoverTally,
  [BLOG_COVER_SCENES.WINDOW]: BlogCoverWindow,
}
