import { HomepageSendCode } from '@/components/homepage/homepage-send-code'
import { HomepageSendDelivery } from '@/components/homepage/homepage-send-delivery'
import { HOMEPAGE_DOORS } from '@/constants/homepage'
import { HOMEPAGE_DOOR_ENTRIES } from '@/constants/homepage-send'
import { homepageDoorSample } from '@/lib/homepage-doors'
import { useInView } from 'motion/react'
import { useRef, useState } from 'react'

export function SiteEmailApiSend() {
  const figure = useRef<HTMLDivElement>(null)
  const seen = useInView(figure, { once: true, amount: 0.3 })
  const [typed, setTyped] = useState(false)
  const entry = HOMEPAGE_DOOR_ENTRIES[HOMEPAGE_DOORS.CODE]
  const sample = homepageDoorSample(entry)

  return (
    <div ref={figure} className="grid min-w-0 gap-4">
      <HomepageSendCode
        sample={sample}
        lines={sample.code.split('\n').length}
        playing={seen}
        caption={entry.caption()}
        onTyped={() => setTyped(true)}
      />
      <HomepageSendDelivery door={entry} sent={typed} />
    </div>
  )
}
