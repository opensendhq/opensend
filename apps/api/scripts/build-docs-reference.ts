import {
  DASHBOARD_DOCS_INDEX_FILE,
  DASHBOARD_DOCS_METHODS_FILE,
  DASHBOARD_DOCS_STARTERS_FILE,
} from '#api/constants/dashboard-docs'
import {
  docsIndexFile,
  docsMethodsFile,
  docsStartersFile,
} from '#api/lib/dashboard/docs-reference'
import { builtDocsReference } from '#api/testing/docs-reference'
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/app/constants')
const reference = await builtDocsReference()

writeFileSync(resolve(root, DASHBOARD_DOCS_INDEX_FILE), docsIndexFile(reference))
writeFileSync(resolve(root, DASHBOARD_DOCS_METHODS_FILE), docsMethodsFile(reference))
writeFileSync(resolve(root, DASHBOARD_DOCS_STARTERS_FILE), docsStartersFile(reference))
console.log(
  `docs: ${reference.index.resources.length} resources, ${Object.values(reference.methods).flat().length} methods, ${reference.index.events.length} events and ${reference.index.errors.length} errors written`,
)
