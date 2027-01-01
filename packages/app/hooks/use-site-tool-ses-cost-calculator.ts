import { SES_NO_SWITCHES, SES_START_TEXTS, SES_WAYS } from '@/constants/ses-cost'
import { sesBills, sesCheapest, sesCountsUnread, sesUsageOf } from '@/lib/ses-cost'
import type { SesCostCalculator } from '@/types/interfaces/site-tool-ses-cost-calculator'
import type {
  SesCountTexts,
  SesSwitches,
  SesWay,
} from '@/types/types/site-tool-ses-cost-calculator'
import { useMemo, useState } from 'react'

export function useSiteToolSesCostCalculator(): SesCostCalculator {
  const [texts, setTexts] = useState<SesCountTexts>(SES_START_TEXTS)
  const [switches, setSwitches] = useState<SesSwitches>(SES_NO_SWITCHES)
  const [chosen, setChosen] = useState<SesWay | null>(null)

  const usage = useMemo(() => sesUsageOf(texts, switches), [texts, switches])
  const unread = useMemo(() => sesCountsUnread(texts), [texts])
  const bills = useMemo(() => (usage ? sesBills(usage) : []), [usage])
  const cheapest = bills.length > 0 ? sesCheapest(bills) : SES_WAYS.NONE

  return {
    texts,
    switches,
    usage,
    unread,
    bills,
    cheapest,
    shown: chosen ?? cheapest,
    setText: (id, text) => setTexts((held) => ({ ...held, [id]: text })),
    setSwitch: (id, on) => setSwitches((held) => ({ ...held, [id]: on })),
    setWay: setChosen,
  }
}
