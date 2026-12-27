import { DASHBOARD_CLI_SESSIONS_FILE } from '#api/constants/dashboard-cli-sessions'
import {
  DASHBOARD_DOCS_FACTS_FILE,
  DASHBOARD_DOCS_INDEX_FILE,
  DASHBOARD_DOCS_METHODS_FOLDER,
  DASHBOARD_DOCS_RESOURCES_FILE,
  DASHBOARD_DOCS_SAMPLES_FOLDER,
  DASHBOARD_DOCS_STARTERS_FILE,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_DOCS_MOVES_FILE } from '#api/constants/dashboard-docs-moves'
import { DASHBOARD_DOCS_STACKS_FILE } from '#api/constants/dashboard-docs-stacks'
import { docsMethodFiles } from '#api/lib/dashboard/docs-method-files'
import {
  cliSessionsFile,
  docsFactsFile,
  docsIndexFile,
  docsMovesFile,
  docsResourcesFile,
  docsStacksFile,
  docsStartersFile,
} from '#api/lib/dashboard/docs-reference'
import { cliSessionsRun } from '#api/testing/cli-sessions'
import { builtDocsReference, docsMovesRead, docsStacksRead } from '#api/testing/docs-reference'
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/app/constants')
const reference = await builtDocsReference()
const stacks = docsStacksRead()
const moves = docsMovesRead()
const sessions = await cliSessionsRun()

writeFileSync(resolve(root, DASHBOARD_DOCS_INDEX_FILE), docsIndexFile(reference))
writeFileSync(resolve(root, DASHBOARD_DOCS_RESOURCES_FILE), docsResourcesFile(reference))
writeFileSync(resolve(root, DASHBOARD_DOCS_FACTS_FILE), docsFactsFile(reference))
const methodFiles = docsMethodFiles(reference)
for (const folder of [DASHBOARD_DOCS_METHODS_FOLDER, DASHBOARD_DOCS_SAMPLES_FOLDER]) {
  mkdirSync(resolve(root, folder), { recursive: true })
  for (const name of readdirSync(resolve(root, folder))) {
    if (!Object.hasOwn(methodFiles, join(folder, name))) rmSync(resolve(root, folder, name))
  }
}
for (const [file, text] of Object.entries(methodFiles)) writeFileSync(resolve(root, file), text)
writeFileSync(resolve(root, DASHBOARD_DOCS_STARTERS_FILE), docsStartersFile(reference))
writeFileSync(resolve(root, DASHBOARD_DOCS_STACKS_FILE), docsStacksFile(stacks))
writeFileSync(resolve(root, DASHBOARD_DOCS_MOVES_FILE), docsMovesFile(moves))
writeFileSync(resolve(root, DASHBOARD_CLI_SESSIONS_FILE), cliSessionsFile(sessions))
console.log(
  `docs: ${reference.index.resources.length} resources, ${Object.values(reference.methods).flat().length} methods, ${reference.index.events.length} events, ${reference.index.errors.length} errors, ${Object.keys(stacks).length} stacks, ${Object.keys(moves).length} files to move with and ${Object.keys(sessions).length} terminal sessions written`,
)
