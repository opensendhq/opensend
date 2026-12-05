import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageSendCode } from '@/components/homepage/homepage-send-code'
import { HomepageSendDelivery } from '@/components/homepage/homepage-send-delivery'
import {
  HOMEPAGE_DOOR_ENTRIES,
  HOMEPAGE_DOOR_ORDER,
  HOMEPAGE_DOOR_STEPS,
  HOMEPAGE_DOORS,
  HOMEPAGE_FIGURE_TITLE_CLASS,
  HOMEPAGE_SECTION_IDS,
  HOMEPAGE_SECTION_MARKS,
  HOMEPAGE_SEND_CYCLE_MS,
  HOMEPAGE_SEND_FACTS,
} from '@/constants/homepage'
import {
  HOMEPAGE_SEND_KIND_ENTRIES,
  HOMEPAGE_SEND_KIND_ORDER,
  HOMEPAGE_SEND_KINDS,
} from '@/constants/homepage-send'
import { homepageDoorLines, homepageDoorSample, homepageSendRun } from '@/lib/homepage-doors'
import type { HomepageSendChoice } from '@/types/interfaces/homepage-send'
import { m } from '@repo/messages/paraglide/messages'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { SegmentedTabs } from '@repo/ui/components/segmented-tabs'
import { StepList } from '@repo/ui/components/step-list'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { cn } from '@repo/ui/lib/utils'
import { useInView } from 'motion/react'
import { useMemo, useRef, useState } from 'react'

export function HomepageSend() {
  const figures = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figures)
  const seen = useInView(figures, { once: true, amount: 0.3 })
  const [chosen, setChosen] = useState<HomepageSendChoice | null>(null)
  const [typed, setTyped] = useState<string | null>(null)
  const cycling = alive && !chosen
  const turn = useCycle(HOMEPAGE_DOOR_ORDER.length, HOMEPAGE_SEND_CYCLE_MS, cycling)
  const door = chosen?.door ?? HOMEPAGE_DOOR_ORDER[turn] ?? HOMEPAGE_DOORS.CODE
  const kind =
    chosen?.kind ?? HOMEPAGE_SEND_KIND_ORDER[turn] ?? HOMEPAGE_SEND_KINDS.TRANSACTIONAL
  const entry = HOMEPAGE_DOOR_ENTRIES[door]
  const sort = HOMEPAGE_SEND_KIND_ENTRIES[kind]
  const run = homepageSendRun(entry, sort)
  const sample = useMemo(() => homepageDoorSample(entry, sort), [entry, sort])
  const lines = useMemo(() => homepageDoorLines(), [])
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.SEND]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.SEND}
      tone={mark.tone}
      className="bg-border grid gap-px"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.SEND}
        lead={m['homepage.send.lead']()}
        rest={m['homepage.send.rest']()}
        className="bg-background"
      />
      <div className="bg-border grid gap-px lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <StepList
          items={HOMEPAGE_DOOR_STEPS.map((item) => ({
            id: item.id,
            icon: item.icon,
            title: item.title(),
            description: item.line(),
          }))}
          value={door}
          onValueChange={(next) =>
            setChosen({ door: HOMEPAGE_DOOR_ORDER.find((id) => id === next) ?? door, kind })
          }
          label={m['homepage.send.calls']()}
          playing={cycling}
          duration={HOMEPAGE_SEND_CYCLE_MS}
          className="bg-background"
        />
        <FigureStage>
          <div ref={figures} className="grid min-w-0 gap-4 p-4 pt-14 sm:p-8 sm:pt-14">
            <SegmentedTabs
              size={SEGMENTED_TABS_SIZES.PANEL}
              aria-label={m['homepage.send.kinds']()}
              items={HOMEPAGE_SEND_KIND_ORDER.map((id) => ({
                value: id,
                label: HOMEPAGE_SEND_KIND_ENTRIES[id].label(),
                icon: HOMEPAGE_SEND_KIND_ENTRIES[id].icon,
              }))}
              value={kind}
              onValueChange={(next) => setChosen({ door, kind: next })}
              className="min-w-0"
            />
            <h3 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
              <span className="text-foreground">{m['homepage.send.callLead']()}</span>{' '}
              {m['homepage.send.callRest']()}
            </h3>
            <HomepageSendCode
              key={run}
              sample={sample}
              lines={lines}
              playing={seen}
              caption={entry.caption()}
              onTyped={() => setTyped(run)}
            />
            <h3 className={cn(HOMEPAGE_FIGURE_TITLE_CLASS, 'mt-3')}>
              <span className="text-foreground">{m['homepage.send.answerLead']()}</span>{' '}
              {m['homepage.send.answerRest']()}
            </h3>
            <HomepageSendDelivery door={entry} kind={sort} sent={typed === run} />
          </div>
        </FigureStage>
      </div>
      <HomepageFacts facts={HOMEPAGE_SEND_FACTS} />
    </HomepageSection>
  )
}
