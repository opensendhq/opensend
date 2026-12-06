import type { AdminWorldMails } from '#api/types/interfaces/admin-world'

export type AdminWorldMail = AdminWorldMails[keyof AdminWorldMails]

export type AdminWorldHeaders = Record<string, string | null>
