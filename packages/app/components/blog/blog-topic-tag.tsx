import { blogTopicPath } from '@/lib/blog'
import type { BlogTopicTagProps } from '@/types/interfaces/blog'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { TONE_TAG_LINK_CLASS } from '@repo/ui/constants/tones'
import { Link } from 'react-router'

export function BlogTopicTag({ topic }: BlogTopicTagProps) {
  return (
    <Link to={blogTopicPath(topic)} rel="tag" className={TONE_TAG_LINK_CLASS}>
      <ToneTag icon={topic.icon}>{topic.label()}</ToneTag>
    </Link>
  )
}
