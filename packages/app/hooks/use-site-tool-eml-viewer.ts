import type {
  EmlViewerChecked,
  EmlViewerOpened,
  EmlViewerState,
} from '@/types/interfaces/site-tool-eml-viewer'
import { emlBodyFindings, emlInOrder, emlReport, isEmlBodySigned } from '@/lib/eml-findings'
import { EML_BODY_STATES, EML_ERRORS, EML_MOST } from '@/constants/eml'
import { EML_VIEWER_EXAMPLES } from '@/constants/site-tool-eml-viewer'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import type { EmlFile } from '@/types/interfaces/eml'
import { bytesOfText } from '@/lib/site-tool-bytes'
import { emlBodyState } from '@/lib/eml-signature'
import type { EmlError } from '@/types/types/eml'
import { emlRead } from '@/lib/eml-read'

export function useSiteToolEmlViewer(): EmlViewerState {
  const [text, setText] = useState('')
  const [opened, setOpened] = useState<EmlViewerOpened | null>(null)
  const [failed, setFailed] = useState<EmlError | null>(null)
  const [trail, setTrail] = useState<EmlFile[]>([])
  const [checked, setChecked] = useState<EmlViewerChecked | null>(null)
  const settled = useDeferredValue(text)
  const inner = trail.at(-1)

  const read = useMemo(() => {
    if (inner) return emlRead(inner.bytes, inner.isPasted)
    if (opened) return emlRead(opened.bytes, false)
    return settled ? emlRead(bytesOfText(settled), true) : null
  }, [inner, opened, settled])
  const message = read?.message ?? null
  const report = useMemo(() => (message ? emlReport(message) : null), [message])

  useEffect(() => {
    if (!message || !isEmlBodySigned(message)) return
    let isLeft = false
    const check = async () => {
      const checks = await Promise.all(
        message.signatures.map(async (signature) => ({
          domain: signature.domain,
          state: await emlBodyState(message, signature).catch(() => EML_BODY_STATES.UNREAD),
        })),
      )
      if (!isLeft) setChecked({ message, checks })
    }
    void check()
    return () => {
      isLeft = true
    }
  }, [message])

  const findings = useMemo(() => {
    if (!report) return []
    const checks = checked?.message === report.message ? checked.checks : []
    return emlInOrder([...report.findings, ...emlBodyFindings(checks)])
  }, [report, checked])

  const start = (next: EmlViewerOpened | null, written: string, error: EmlError | null) => {
    setTrail([])
    setOpened(next)
    setText(written)
    setFailed(error)
  }

  const openFile = async (file: File) => {
    if (file.size > EML_MOST) {
      start(null, '', EML_ERRORS.TOO_LARGE)
      return
    }
    try {
      start({ name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) }, '', null)
    } catch {
      start(null, '', EML_ERRORS.UNREADABLE)
    }
  }

  return {
    text,
    opened,
    trail,
    report,
    findings,
    error: failed ?? read?.error ?? null,
    onText: (next) => start(null, next, null),
    onFiles: ([file]) => {
      if (file) void openFile(file)
    },
    onExample: (id) =>
      start(null, EML_VIEWER_EXAMPLES.find((example) => example.id === id)?.text ?? '', null),
    onClear: () => start(null, '', null),
    onOpen: (file) => setTrail((files) => [...files, file]),
    onBack: () => setTrail((files) => files.slice(0, -1)),
  }
}
