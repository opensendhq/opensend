import { DOCS_DNS_GROUPS } from '@/constants/docs-dns-heads'
import { DOCS_GUIDE_GROUPS } from '@/constants/docs-guide-heads'
import type { DocsHeadGroup } from '@/types/interfaces/docs'

export const DOCS_HEAD_GROUPS: DocsHeadGroup[] = [...DOCS_GUIDE_GROUPS, ...DOCS_DNS_GROUPS]
