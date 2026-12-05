import type { RequestScope } from '@/ts/core/RequestScope'

export type ItemImportUploadOptions = RequestScope & {
    filename?: string
}