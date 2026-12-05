import {
  DOCS_TESTER_AUTHS,
  DOCS_TESTER_FAILED,
  DOCS_TESTER_IDLE,
  DOCS_TESTER_PENDING,
} from '@/constants/docs'
import { useDocsTesterAccess } from '@/hooks/use-docs-tester-access'
import { docsFieldGroups } from '@/lib/docs'
import {
  docsTesterBodyValid,
  docsTesterCurl,
  docsTesterDraft,
  docsTesterMissing,
  docsTesterRequest,
  docsTesterSample,
  docsTesterSend,
} from '@/lib/docs-tester'
import type { DocsTesterDraft, DocsTesterRun, DocsTesterState } from '@/types/interfaces/docs'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import { BACKEND_URL } from '@repo/ui/constants/urls'
import { useEffect, useRef, useState } from 'react'

export function useDocsTester(method: DashboardDocsMethod, signedIn: boolean): DocsTesterState {
  const access = useDocsTesterAccess()
  const sample = docsTesterSample(method)
  const [draft, setDraft] = useState<DocsTesterDraft>(() => docsTesterDraft(sample))
  const [run, setRun] = useState<DocsTesterRun>(DOCS_TESTER_IDLE)
  const pending = useRef<AbortController | null>(null)

  useEffect(() => () => pending.current?.abort(), [])

  const request = docsTesterRequest(BACKEND_URL, method, draft)
  const [missing] = docsTesterMissing(method, draft)
  const auth = access.choice ?? (signedIn ? DOCS_TESTER_AUTHS.SESSION : DOCS_TESTER_AUTHS.KEY)
  const keyed = auth === DOCS_TESTER_AUTHS.KEY
  const problem = missing
    ? m['docs.tester.missing']({ name: missing })
    : !docsTesterBodyValid(draft.body)
      ? m['docs.tester.bodyInvalid']()
      : keyed && !access.key.trim()
        ? m['docs.tester.keyMissing']()
        : !keyed && !signedIn
          ? m['docs.tester.signedOut']()
          : null

  const send = () => {
    if (problem || run.pending) return
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setRun(DOCS_TESTER_PENDING)
    docsTesterSend(request, auth, access.key, controller.signal)
      .then((answer) => {
        if (!controller.signal.aborted) setRun({ pending: false, answer, failed: false })
      })
      .catch(() => {
        if (!controller.signal.aborted) setRun(DOCS_TESTER_FAILED)
      })
  }

  return {
    auth,
    draft,
    sample,
    groups: docsFieldGroups(method),
    request,
    curl: docsTesterCurl(request),
    problem,
    ready: problem === null,
    run,
    setPath: (name, value) => setDraft((last) => ({ ...last, path: { ...last.path, [name]: value } })),
    setQuery: (name, value) =>
      setDraft((last) => ({ ...last, query: { ...last.query, [name]: value } })),
    setBody: (body) => setDraft((last) => ({ ...last, body })),
    reset: () => {
      pending.current?.abort()
      setDraft(docsTesterDraft(sample))
      setRun(DOCS_TESTER_IDLE)
    },
    send,
  }
}
