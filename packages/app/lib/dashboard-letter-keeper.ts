import { DASHBOARD_LETTER_BLANK } from '@/constants/dashboard-composer'
import {
  DASHBOARD_LETTER_HOLDS,
  DASHBOARD_LETTER_TRIES,
  DASHBOARD_LETTER_UNSURE_MAX,
} from '@/constants/dashboard-letter'
import {
  isAnswered,
  isPassing,
  isUnreached,
  letterRefusalOf,
} from '@/lib/dashboard-letter-answers'
import { comingFrom, landedIn, lettersFileOf } from '@/lib/dashboard-letter-files'
import {
  isBlankLetter,
  isOwnPicture,
  isShownIn,
  joinedLetter,
  letterFields,
  letterOf,
  picturesIn,
  sameFiles,
  sameLetter,
  saysNothing,
  saysTheSame,
  withoutPictures,
} from '@/lib/dashboard-letters'
import { newId } from '@/lib/page-ids'
import type { DashboardComingFile, DashboardLetter } from '@/types/interfaces/dashboard-composer'
import type {
  DashboardLetterBeginning,
  DashboardLetterKeeper,
  DashboardLetterKeeperOptions,
  DashboardLetterReading,
  DashboardLetterView,
} from '@/types/interfaces/dashboard-letter'
import type { DashboardApiDraft, DashboardApiDraftChange } from '@/types/types/dashboard-api'
import { DASHBOARD_DRAFT_KINDS } from '@repo/api/constants/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'

export const letterKeeper = ({
  inboxId,
  start,
  calls,
  news,
  pauseMs,
  retryMs,
}: DashboardLetterKeeperOptions): DashboardLetterKeeper => {
  const { RIVAL, CHANGED, GONE, SENT } = DASHBOARD_LETTER_HOLDS
  const { FORWARD, NEW, REPLY } = DASHBOARD_DRAFT_KINDS
  const listeners = new Set<() => void>()
  const picked = new Map<string, DashboardComingFile>()
  const unwanted = new Set<string>()
  let answers = start.emailId
  let clean = start.letter
  let base = start.letter
  let unsure: DashboardLetter[] = []
  let beginning: DashboardLetterBeginning | null = null
  let unheard: DashboardApiDraft | null = null
  let missed: string | null = null
  let turn: Promise<unknown> = Promise.resolve()
  let timer: ReturnType<typeof setTimeout> | null = null
  let working = false
  let saving = false
  let closed = false
  let resting = false
  let doubtful = false
  let touched = false
  let lost = 0
  let view: DashboardLetterView = {
    kind: start.kind,
    letter: start.letter,
    draft: start.draft,
    coming: [],
    hold: start.draft?.sentId ? { kind: SENT, draft: start.draft } : null,
    failure: null,
    unsaved: false,
    state: SAVE_INDICATOR_STATES.SAVED,
    busy: false,
    sending: false,
  }

  const dirty = (): boolean => !sameLetter(view.letter, clean)

  const show = (change: Partial<DashboardLetterView>): void => {
    view = { ...view, ...change }
    const orphaned = touched && view.hold?.kind === GONE && !saysNothing(view.letter)
    const unsaved = !closed && (dirty() || view.coming.length > 0 || orphaned)
    const { SAVED, SAVING, FAILED, UNSAVED } = SAVE_INDICATOR_STATES
    const behind = saving ? SAVING : view.failure === null ? UNSAVED : FAILED
    view = { ...view, unsaved, state: unsaved ? behind : SAVED }
    for (const listener of listeners) listener()
  }

  const inTurn = <Result>(work: () => Promise<Result>): Promise<Result> => {
    const next = turn.then(async () => {
      working = true
      try {
        return await work()
      } finally {
        working = false
        const heard = unheard
        unheard = null
        if (heard) seen(heard)
        if (missed) vanished(missed)
      }
    })
    turn = next.catch(() => undefined)
    return next
  }

  const calm = (): void => {
    if (timer !== null) clearTimeout(timer)
    timer = null
  }

  const later = (ms: number): void => {
    if (timer !== null || closed || view.hold || !view.unsaved) return
    timer = setTimeout(() => void save(), ms)
  }

  const soon = (): void => {
    calm()
    later(pauseMs)
  }

  const took = (answer: DashboardApiDraft, said: DashboardLetter | null): void => {
    base = letterOf(answer)
    if (said) {
      clean = said
      unsure = []
    }
    show({ draft: answer, failure: null })
    news.kept(answer)
  }

  const isOurs = (theirs: DashboardLetter): boolean =>
    [base, view.letter, ...unsure].some((letter) => sameLetter(letter, theirs))

  const judged = (now: DashboardApiDraft): boolean => {
    if (now.sentId) {
      show({ draft: now, hold: { kind: SENT, draft: now } })
      return false
    }
    const theirs = letterOf(now)
    const ours = isOurs(theirs)
    if (!ours && dirty()) {
      show({ hold: { kind: CHANGED, draft: now } })
      return false
    }
    base = theirs
    if (ours) {
      if (sameLetter(theirs, view.letter)) clean = view.letter
      show({ draft: now, hold: null })
    } else {
      clean = theirs
      show({ draft: now, letter: theirs, hold: null })
    }
    return true
  }

  const lookedAt = async (id: string): Promise<DashboardApiDraft | null> => {
    try {
      return await calls.read(id)
    } catch (error) {
      if (letterRefusalOf(error) !== GONE) throw error
      show({ hold: { kind: GONE, draft: null } })
      return null
    }
  }

  const written = async (
    changeOf: (held: DashboardApiDraft) => Omit<DashboardApiDraftChange, 'id' | 'updatedAt'>,
    said: DashboardLetter | null,
    isDone: (now: DashboardApiDraft) => boolean = () => false,
  ): Promise<boolean> => {
    for (let left = DASHBOARD_LETTER_TRIES; ; left -= 1) {
      const held = view.draft
      if (!held) return false
      try {
        const change = { ...changeOf(held), id: held.id, updatedAt: held.updatedAt }
        took(await calls.update(change), said)
        return true
      } catch (error) {
        if (said && !isAnswered(error)) {
          unsure = [...unsure, said].slice(-DASHBOARD_LETTER_UNSURE_MAX)
        }
        if (letterRefusalOf(error) === null || left === 0) throw error
        const now = await lookedAt(held.id)
        if (!now || !judged(now)) return false
        if (isDone(now)) return true
      }
    }
  }

  const without = (fileIds: readonly string[]): Promise<boolean> =>
    written(
      ({ attachments }) => ({
        attachments: attachments.flatMap(({ id }) => (fileIds.includes(id) ? [] : [{ id }])),
      }),
      null,
    )

  const tidied = async (): Promise<void> => {
    const spare = (view.draft?.attachments ?? []).filter(({ id }) =>
      unwanted.has(picked.get(id)?.key ?? ''),
    )
    if (spare.length > 0 && !closed && !view.hold) await without(spare.map(({ id }) => id))
  }

  const landed = (files: readonly DashboardComingFile[]): void => {
    const last = view.draft && files.length > 0 ? view.draft.attachments.slice(-files.length) : []
    for (const [index, { id }] of last.entries()) {
      const file = files[index]
      if (file) picked.set(id, file)
    }
    show({ coming: view.coming.filter((file) => !files.includes(file)) })
  }

  const dropped = (files: readonly DashboardComingFile[]): void => {
    lost += files.length
    show({ coming: view.coming.filter((file) => !files.includes(file)) })
    news.filesLost(files)
  }

  const readFrom = async (
    files: readonly DashboardComingFile[],
  ): Promise<DashboardLetterReading> => {
    const read = await Promise.all(
      files.map(async (file) => ({ file, content: await lettersFileOf(file) })),
    )
    const unread = read.flatMap(({ file, content }) => (content ? [] : [file]))
    if (unread.length > 0) {
      dropped(unread)
      news.filesUnread(unread.map(({ file }) => file.name))
    }
    return {
      files: read.flatMap(({ file, content }) => (content ? [file] : [])),
      contents: read.flatMap(({ content }) => content ?? []),
    }
  }

  const refused = (files: readonly DashboardComingFile[], error: unknown): void => {
    if (isPassing(error) || files.length === 0) throw error
    dropped(files)
    news.failed(m['dashboard.composer.fileNotAdded'](), error)
  }

  const created = async (first: DashboardLetterBeginning): Promise<DashboardApiDraft> => {
    const { to, cc, bcc, subject, html, text, withFiles } = first.letter
    return calls.create({
      ...(answers === null ? { inbox: inboxId } : { email: answers }),
      kind: view.kind,
      to,
      cc,
      bcc,
      subject,
      html: html || undefined,
      text: text || undefined,
      attachments: first.contents.length > 0 ? first.contents : undefined,
      withFiles: view.kind === FORWARD ? withFiles : undefined,
      idempotencyKey: first.key,
    })
  }

  const started = async (): Promise<DashboardLetterBeginning | null> => {
    if (beginning) return beginning
    const blank = view.kind === NEW && isBlankLetter(view.letter)
    const letter = view.letter
    const reading = await readFrom(blank ? view.coming : [])
    if (blank && reading.files.length === 0) {
      clean = letter
      show({ failure: null })
      return null
    }
    return { ...reading, key: newId(), letter, tried: false }
  }

  const begun = async (): Promise<boolean> => {
    const first = await started()
    if (!first) return false
    let made: DashboardApiDraft
    try {
      made = await created(first)
    } catch (error) {
      if (answers !== null && letterRefusalOf(error) === GONE) {
        answers = null
        beginning = null
        show({ kind: NEW })
        news.alone()
        return begun()
      }
      const broke = !isAnswered(error) && !isUnreached(error)
      const done = isAnswered(error) || (broke && first.tried)
      beginning = done ? null : { ...first, tried: first.tried || broke }
      refused(first.files, error)
      return false
    }
    beginning = null
    if (view.kind === REPLY && !saysTheSame(made, first.letter)) {
      show({ hold: { kind: RIVAL, draft: made }, failure: null })
      return false
    }
    const theirs = letterOf(made)
    const exact = view.kind !== REPLY || sameLetter(theirs, first.letter)
    took(made, exact ? first.letter : null)
    if (!exact && !dirty()) {
      clean = theirs
      show({ letter: theirs })
    }
    landed(first.files)
    news.begun(made)
    return true
  }

  const uploaded = async (): Promise<void> => {
    const { files, contents } = await readFrom(view.coming)
    if (files.length === 0 || view.hold) return
    try {
      const done = await written(
        (held) => ({ attachments: [...held.attachments.map(({ id }) => ({ id })), ...contents] }),
        null,
        (now) => landedIn(now, files),
      )
      if (done) landed(files)
    } catch (error) {
      refused(files, error)
    }
  }

  const push = async (): Promise<void> => {
    if (closed || resting || view.hold) return
    if (!view.unsaved) {
      if (view.failure !== null) show({ failure: null })
      return
    }
    saving = true
    show({})
    try {
      if (!view.draft && !(await begun())) return
      const said = view.letter
      if (dirty() && !(await written(() => letterFields(said), said))) return
      await uploaded()
      await tidied()
    } finally {
      saving = false
      show({})
    }
  }

  const saved = async (aloud: boolean): Promise<void> => {
    calm()
    try {
      await inTurn(push)
    } catch (error) {
      const told = view.failure !== null
      show({ failure: error })
      if (aloud || !told) news.failed(m['dashboard.composer.notSaved'](), error)
      if (isPassing(error)) later(retryMs)
    }
  }

  const save = (): Promise<void> => saved(false)

  const settle = async (): Promise<boolean> => {
    const before = lost
    for (let left = DASHBOARD_LETTER_TRIES; left > 0; left -= 1) {
      await saved(true)
      if (view.hold || view.failure !== null || !view.unsaved) break
    }
    return !view.unsaved && view.hold === null && lost === before
  }

  const withoutSpares = async (): Promise<boolean> => {
    const spare = (view.draft?.attachments ?? []).filter(
      ({ contentId }) => isOwnPicture(contentId) && !isShownIn(contentId, view.letter.html),
    )
    return spare.length === 0 || without(spare.map(({ id }) => id))
  }

  const away = (to: string[]): string[] => {
    closed = true
    show({})
    return to
  }

  const sentOff = async (): Promise<string[] | null> => {
    if (closed || view.hold) return null
    if (!view.draft && !(await begun())) return null
    if (!(await withoutSpares())) return null
    for (let left = DASHBOARD_LETTER_TRIES; ; left -= 1) {
      const held = view.draft
      if (!held) return null
      try {
        const { to } = await calls.send({ id: held.id, updatedAt: held.updatedAt })
        return away(to)
      } catch (error) {
        const refusal = letterRefusalOf(error)
        if (refusal === null && isAnswered(error)) throw error
        if (refusal === null) doubtful = true
        const now = await lookedAt(held.id).catch(() => {
          throw error
        })
        if (!now) return null
        if (now.sentId && doubtful) return away(now.to)
        if (refusal === null || left === 0) throw error
        const read = view.letter
        if (!judged(now)) return null
        if (!sameLetter(read, view.letter) || !sameFiles(held, now)) {
          news.changed()
          return null
        }
      }
    }
  }

  const send = async (): Promise<string[] | null> => {
    if (closed || view.sending || view.hold) return null
    show({ sending: true })
    try {
      return (await settle()) ? await inTurn(sentOff) : null
    } catch (error) {
      news.failed(m['dashboard.composer.notSent'](), error)
      return null
    } finally {
      show({ sending: false })
    }
  }

  const anew = (): void => {
    const held = view.draft?.attachments ?? []
    const again = held.flatMap(({ id }) => picked.get(id) ?? [])
    const left = held.filter(({ id }) => !picked.has(id))
    clean = DASHBOARD_LETTER_BLANK
    base = DASHBOARD_LETTER_BLANK
    unsure = []
    beginning = null
    doubtful = false
    show({ draft: null, hold: null, coming: [...comingFrom(again), ...view.coming] })
    if (left.length > 0) news.filesLeft(left.map(({ filename }) => filename))
  }

  const picturesKept = (): void => {
    const here = new Set(
      [...(view.draft?.attachments ?? []), ...view.coming].map(({ contentId }) => contentId),
    )
    const missing = picturesIn(view.letter.html).filter((contentId) => !here.has(contentId))
    if (missing.length === 0) return
    const files = [...picked.values()]
    const back = missing.flatMap(
      (contentId) => files.find((file) => file.contentId === contentId) ?? [],
    )
    const gone = missing.filter((contentId) => back.every((file) => file.contentId !== contentId))
    show({
      letter: { ...view.letter, html: withoutPictures(view.letter.html, gone) },
      coming: [...view.coming, ...comingFrom(back)],
    })
  }

  const mineKept = async (): Promise<void> => {
    const { hold, letter } = view
    if (closed || !hold) return
    if (hold.draft && hold.kind !== SENT) {
      const over = hold.kind === RIVAL ? { attachments: [] } : {}
      try {
        const answer = await calls.update({ ...letterFields(letter), ...over, id: hold.draft.id })
        show({ hold: null })
        took(answer, letter)
        if (hold.kind === RIVAL) news.begun(answer)
      } catch (error) {
        if (letterRefusalOf(error) === null) throw error
        anew()
      }
    } else {
      anew()
    }
    picturesKept()
    await push()
  }

  const keepMine = async (): Promise<void> => {
    if (view.busy) return
    show({ busy: true })
    try {
      await inTurn(mineKept)
    } catch (error) {
      show({ failure: error })
      news.failed(m['dashboard.composer.notSaved'](), error)
      if (isPassing(error)) later(retryMs)
    } finally {
      show({ busy: false })
    }
  }

  const takeTheirs = (): void => {
    const { hold } = view
    if (!hold?.draft || view.busy) return
    const theirs = letterOf(hold.draft)
    clean = theirs
    base = theirs
    unsure = []
    beginning = null
    show({ draft: hold.draft, letter: theirs, hold: null, coming: [], failure: null })
    if (hold.kind === RIVAL) news.begun(hold.draft)
  }

  function seen(now: DashboardApiDraft): void {
    const held = view.draft
    if (closed || !held || now.id !== held.id) return
    if (working) {
      unheard = now
      return
    }
    const known = view.hold?.draft?.updatedAt ?? held.updatedAt
    const stale = !now.sentId && now.updatedAt < known
    if (held.sentId || view.hold?.kind === GONE || stale) return
    if (judged(now)) later(pauseMs)
  }

  function vanished(id: string): void {
    missed = working ? id : null
    const known = view.hold?.kind
    if (closed || working || view.draft?.id !== id || known === SENT || known === GONE) return
    show({ hold: { kind: GONE, draft: null } })
  }

  return {
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    view: () => view,
    change: (change) => {
      touched = true
      show({ letter: { ...view.letter, ...change } })
      soon()
    },
    join: (people) => {
      show({ letter: joinedLetter(view.letter, people) })
      soon()
    },
    attach: (files) => {
      if (closed) return
      touched = true
      show({ coming: [...view.coming, ...comingFrom(files)] })
      void save()
    },
    detach: async (fileIds) => {
      try {
        await inTurn(async () => {
          if (!closed && !view.hold && view.draft) await without(fileIds)
        })
      } catch (error) {
        news.failed(m['dashboard.composer.fileNotRemoved'](), error)
      }
    },
    drop: async (key) => {
      unwanted.add(key)
      show({ coming: view.coming.filter((file) => file.key !== key) })
      try {
        await inTurn(tidied)
      } catch (error) {
        news.failed(m['dashboard.composer.fileNotRemoved'](), error)
      }
    },
    save,
    rest: async (rests) => {
      resting = rests
      if (rests) await turn
      else soon()
    },
    settle,
    send,
    seen,
    vanished,
    keepMine,
    takeTheirs,
    close: () => {
      closed = true
      calm()
      show({})
    },
  }
}
