import { DocsPageView } from '@/components/docs/docs-page-view'
import { DOCS_PAGE_START } from '@/constants/docs-pages-start'
import { docsMeta } from '@/lib/docs'
import type { MetaArgs } from 'react-router'

export const meta = ({ location }: MetaArgs) =>
  docsMeta(DOCS_PAGE_START.title, DOCS_PAGE_START.lede, location.pathname)

export default function DocsIndexRoute() {
  return <DocsPageView page={DOCS_PAGE_START} start />
}
