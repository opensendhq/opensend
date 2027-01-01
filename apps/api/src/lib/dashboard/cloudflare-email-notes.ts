import {
  CLOUDFLARE_EMAIL_HEARD_ID_PREFIX,
  CLOUDFLARE_EMAIL_LEFT_ID_PREFIX,
  CLOUDFLARE_EMAIL_NAMED_ID_PREFIX,
  CLOUDFLARE_EMAIL_NOTE_TYPE,
  CLOUDFLARE_EMAIL_TOLD_ID_PREFIX,
} from '#api/constants/cloudflare-email'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import type {
  CloudflareEmailCandidate,
  CloudflareEmailLeft,
  CloudflareEmailNote,
  CloudflareEmailReported,
} from '#api/types/interfaces/cloudflare-email'
import type { DashboardStore } from '#api/types/interfaces/dashboard'

const { PLATFORM_EVENTS } = DASHBOARD_COLLECTIONS

const leftIdOf = (letterId: string): string => `${CLOUDFLARE_EMAIL_LEFT_ID_PREFIX}${letterId}`

const toldIdOf = (letterId: string): string => `${CLOUDFLARE_EMAIL_TOLD_ID_PREFIX}${letterId}`

const namedIdOf = (messageId: string): string => `${CLOUDFLARE_EMAIL_NAMED_ID_PREFIX}${messageId}`

const heardIdOf = (letterId: string, recipient: string): string =>
  `${CLOUDFLARE_EMAIL_HEARD_ID_PREFIX}${letterId}:${recipient}`

const noted = (store: DashboardStore, { at, ...note }: CloudflareEmailNote): Promise<boolean> =>
  store.insert(PLATFORM_EVENTS, {
    ...note,
    createdAt: at,
    updatedAt: at,
    type: CLOUDFLARE_EMAIL_NOTE_TYPE,
    seen: 1,
    done: true,
  })

export const cloudflareLetterLeft = (
  store: DashboardStore,
  { workspaceId, letterId }: CloudflareEmailLeft,
  at: number,
): Promise<boolean> => noted(store, { workspaceId, id: leftIdOf(letterId), at })

export const cloudflareLetterStayed = async (
  store: DashboardStore,
  { workspaceId, letterId }: CloudflareEmailLeft,
): Promise<void> => {
  await store.remove(PLATFORM_EVENTS, workspaceId, leftIdOf(letterId))
}

export const cloudflareLettersLeft = async (
  store: DashboardStore,
  workspaceId: string,
  letterIds: string[],
): Promise<Map<string, number>> => {
  const notes = await store.getMany(PLATFORM_EVENTS, workspaceId, letterIds.map(leftIdOf))
  return new Map(
    notes.map(({ id, createdAt }) => [id.slice(CLOUDFLARE_EMAIL_LEFT_ID_PREFIX.length), createdAt]),
  )
}

export const cloudflareLettersFree = async <Letter extends CloudflareEmailCandidate>(
  store: DashboardStore,
  { messageId, report: { recipient } }: CloudflareEmailReported,
  letters: Letter[],
): Promise<Letter[]> => {
  const places = [...new Set(letters.map(({ workspaceId }) => workspaceId))]
  const notes = await Promise.all(
    places.map((place) =>
      store.getMany(
        PLATFORM_EVENTS,
        place,
        letters.flatMap(({ workspaceId, letterId }) =>
          workspaceId === place && letterId !== null
            ? [heardIdOf(letterId, recipient), toldIdOf(letterId)]
            : [],
        ),
      ),
    ),
  )
  const about = new Map(notes.flat().map((note) => [note.id, note.about ?? null]))
  return letters.flatMap((letter) => {
    const { letterId, told } = letter
    if (letterId === null) return told === null || told === messageId ? [letter] : []
    const heardAs = about.get(heardIdOf(letterId, recipient)) ?? messageId
    return heardAs === messageId ? [{ ...letter, told: about.get(toldIdOf(letterId)) ?? null }] : []
  })
}

export const cloudflareReportNoted = async (
  store: DashboardStore,
  letter: CloudflareEmailCandidate,
  { messageId, report: { recipient } }: CloudflareEmailReported,
  at: number,
): Promise<void> => {
  const { workspaceId, letterId } = letter
  if (letterId === null) {
    letter.told ??= messageId
    return
  }
  await Promise.all([
    noted(store, { workspaceId, id: toldIdOf(letterId), at, about: messageId }),
    noted(store, { workspaceId, id: heardIdOf(letterId, recipient), at, about: messageId }),
    noted(store, { workspaceId, id: namedIdOf(messageId), at, about: letterId }),
  ])
}

export const cloudflareReportNamed = async (
  store: DashboardStore,
  { homes, messageId }: CloudflareEmailReported,
): Promise<CloudflareEmailCandidate | null> => {
  const notes = await Promise.all(
    homes.map(({ workspaceId }) => store.get(PLATFORM_EVENTS, workspaceId, namedIdOf(messageId))),
  )
  const [letter = null] = notes.flatMap((note) =>
    note?.about ? [{ workspaceId: note.workspaceId, letterId: note.about, told: messageId }] : [],
  )
  return letter
}
