import { DMARC_FILE_ERRORS, DMARC_MAX_BYTES } from '@/constants/dmarc-report'
import {
  SITE_TOOL_DMARC_EXAMPLES,
  SITE_TOOL_DMARC_PASTED_ID,
} from '@/constants/site-tool-dmarc-report-viewer'
import { dmarcBudget } from '@/lib/dmarc-files'
import { dmarcViewOf, reportsInFile } from '@/lib/dmarc-report'
import type { DmarcBudget, DmarcReadReports } from '@/types/interfaces/dmarc-report'
import type {
  SiteToolDmarcFile,
  SiteToolDmarcState,
} from '@/types/interfaces/site-tool-dmarc-report-viewer'
import { useMemo, useRef, useState } from 'react'

const readFile = async (file: File, budget: DmarcBudget): Promise<DmarcReadReports> => {
  if (file.size > DMARC_MAX_BYTES) {
    return { reports: [], error: DMARC_FILE_ERRORS.TOO_BIG, line: null }
  }
  try {
    return await reportsInFile(new Uint8Array(await file.arrayBuffer()), budget)
  } catch {
    return { reports: [], error: DMARC_FILE_ERRORS.UNREADABLE, line: null }
  }
}

export function useSiteToolDmarcReportViewer(): SiteToolDmarcState {
  const [files, setFiles] = useState<SiteToolDmarcFile[]>([])
  const [text, setText] = useState('')
  const [pasted, setPasted] = useState<SiteToolDmarcFile | null>(null)
  const [waiting, setWaiting] = useState(0)
  const latestText = useRef('')
  const lastId = useRef(0)

  const view = useMemo(() => {
    const reports = [...files, ...(pasted ? [pasted] : [])].flatMap((file) => file.reports)
    return reports.length > 0 ? dmarcViewOf(reports) : null
  }, [files, pasted])

  const onText = (next: string) => {
    setText(next)
    latestText.current = next
    if (!next.trim()) {
      setPasted(null)
      return
    }
    void reportsInFile(new TextEncoder().encode(next), dmarcBudget()).then((read) => {
      if (latestText.current !== next) return
      setPasted({ ...read, id: SITE_TOOL_DMARC_PASTED_ID, name: '' })
    })
  }

  const readAll = async (given: File[]) => {
    const budget = dmarcBudget()
    setWaiting((count) => count + 1)
    for (const file of given) {
      const read = await readFile(file, budget)
      lastId.current += 1
      const opened = { ...read, id: String(lastId.current), name: file.name }
      setFiles((before) => [...before, opened])
    }
    setWaiting((count) => count - 1)
  }

  return {
    files,
    text,
    pasted,
    reading: waiting > 0,
    view,
    onFiles: (given) => void readAll(given),
    onText,
    onRemove: (id) => setFiles((before) => before.filter((file) => file.id !== id)),
    onClear: () => {
      setFiles([])
      onText('')
    },
    onExample: (id) => {
      const example = SITE_TOOL_DMARC_EXAMPLES.find((entry) => entry.id === id)
      setFiles([])
      onText(example?.texts.join('') ?? '')
    },
  }
}
