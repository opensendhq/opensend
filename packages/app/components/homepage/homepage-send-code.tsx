import { HOMEPAGE_HERO_CHARS_PER_SECOND, HOMEPAGE_TERMINAL_CARET } from '@/constants/homepage'
import { homepageTyped } from '@/lib/homepage-typed'
import type { HomepageSendCodeProps } from '@/types/interfaces/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'
import { useLatestCallback } from '@repo/ui/hooks/use-latest-callback'
import { useTypedCount } from '@repo/ui/hooks/use-typed-count'
import { useEffect } from 'react'

export function HomepageSendCode({
  sample,
  lines,
  playing,
  caption,
  onTyped,
}: HomepageSendCodeProps) {
  const typed = useTypedCount(sample.code.length, playing, HOMEPAGE_HERO_CHARS_PER_SECOND)
  const done = typed >= sample.code.length
  const notify = useLatestCallback(onTyped)

  useEffect(() => {
    if (done) notify()
  }, [done, notify])

  return (
    <CodeFigure
      code={homepageTyped(sample.code, typed, HOMEPAGE_TERMINAL_CARET, lines)}
      language={sample.language}
      caption={caption}
      className="shadow-raised"
      actions={
        <CopyButton value={sample.code} label={m['homepage.send.copy']()} reveal={false} />
      }
    />
  )
}
