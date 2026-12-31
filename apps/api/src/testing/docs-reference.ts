import { DASHBOARD_DOCS_STARTER_PICKS } from '#api/constants/dashboard-docs'
import {
  DASHBOARD_DOCS_HOSTED_CALLS,
  DASHBOARD_DOCS_SNIPPET_FILES,
  DASHBOARD_DOCS_SNIPPET_FOLDER,
} from '#api/constants/dashboard-docs-world'
import { DASHBOARD_DOCS_MOVES_FOLDER } from '#api/constants/dashboard-docs-moves'
import { DASHBOARD_DOCS_STACKS, DASHBOARD_DOCS_STACKS_FOLDER } from '#api/constants/dashboard-docs-stacks'
import { DASHBOARD_STARTER_STYLE_ORDER } from '#api/constants/dashboard-starter-kit'
import { docsReferenceOf } from '#api/lib/dashboard/docs-reference'
import { dashboardMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { starterDrawn, starterSpecs } from '#api/lib/dashboard/starters'
import { docsEventRun, docsHostedRunOf, docsRunOf } from '#api/testing/docs-world'
import type {
  DashboardDocsReference,
  DashboardDocsRun,
  DashboardDocsSnippets,
  DashboardDocsStarters,
} from '#api/types/interfaces/dashboard-docs'
import type { DashboardDocsStackPrint } from '#api/types/interfaces/dashboard-docs-stacks'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const docsSnippetPath = (file: string): string =>
  resolve(dirname(fileURLToPath(import.meta.url)), DASHBOARD_DOCS_SNIPPET_FOLDER, file)

export const docsStackPath = (file: string): string =>
  resolve(dirname(fileURLToPath(import.meta.url)), DASHBOARD_DOCS_STACKS_FOLDER, file)

export const docsMovePath = (file: string): string =>
  resolve(dirname(fileURLToPath(import.meta.url)), DASHBOARD_DOCS_MOVES_FOLDER, file)

export const docsMovesRead = (): Record<string, string> =>
  Object.fromEntries(
    readdirSync(docsMovePath(''))
      .sort()
      .map((file) => [file, readFileSync(docsMovePath(file), 'utf8').trimEnd()]),
  )

export const docsStacksRead = (): Record<string, DashboardDocsStackPrint> =>
  Object.fromEntries(
    DASHBOARD_DOCS_STACKS.map(({ id, name, version, files }) => [
      id,
      {
        name,
        version,
        files: Object.fromEntries(
          files.map(({ path, source }) => [path, readFileSync(docsStackPath(source), 'utf8').trimEnd()]),
        ),
      },
    ]),
  )

const snippetsRead = (): DashboardDocsSnippets => {
  const read = (file: string): string => readFileSync(docsSnippetPath(file), 'utf8').trimEnd()
  return {
    sdkSetup: read(DASHBOARD_DOCS_SNIPPET_FILES.sdkSetup),
    sdkOptions: read(DASHBOARD_DOCS_SNIPPET_FILES.sdkOptions),
    firstEmail: read(DASHBOARD_DOCS_SNIPPET_FILES.firstEmail),
    sdkCalls: read(DASHBOARD_DOCS_SNIPPET_FILES.sdkCalls),
    sdkErrors: read(DASHBOARD_DOCS_SNIPPET_FILES.sdkErrors),
    sdkIdempotent: read(DASHBOARD_DOCS_SNIPPET_FILES.sdkIdempotent),
    webhookHandler: read(DASHBOARD_DOCS_SNIPPET_FILES.webhookHandler),
    eventFromPayment: read(DASHBOARD_DOCS_SNIPPET_FILES.eventFromPayment),
    branchByPlan: read(DASHBOARD_DOCS_SNIPPET_FILES.branchByPlan),
    sendAttachments: read(DASHBOARD_DOCS_SNIPPET_FILES.sendAttachments),
    sendTemplate: read(DASHBOARD_DOCS_SNIPPET_FILES.sendTemplate),
    sendReceipt: read(DASHBOARD_DOCS_SNIPPET_FILES.sendReceipt),
    trialEnding: read(DASHBOARD_DOCS_SNIPPET_FILES.trialEnding),
    templateDesign: read(DASHBOARD_DOCS_SNIPPET_FILES.templateDesign),
    templateStarter: read(DASHBOARD_DOCS_SNIPPET_FILES.templateStarter),
    broadcastStarter: read(DASHBOARD_DOCS_SNIPPET_FILES.broadcastStarter),
    cliCommands: read(DASHBOARD_DOCS_SNIPPET_FILES.cliCommands),
    cliRelease: read(DASHBOARD_DOCS_SNIPPET_FILES.cliRelease),
    mcpCall: read(DASHBOARD_DOCS_SNIPPET_FILES.mcpCall),
    mcpCheck: read(DASHBOARD_DOCS_SNIPPET_FILES.mcpCheck),
    pythonSetup: read(DASHBOARD_DOCS_SNIPPET_FILES.pythonSetup),
    pythonOptions: read(DASHBOARD_DOCS_SNIPPET_FILES.pythonOptions),
    pythonFirstEmail: read(DASHBOARD_DOCS_SNIPPET_FILES.pythonFirstEmail),
    pythonCalls: read(DASHBOARD_DOCS_SNIPPET_FILES.pythonCalls),
    pythonErrors: read(DASHBOARD_DOCS_SNIPPET_FILES.pythonErrors),
    pythonWebhook: read(DASHBOARD_DOCS_SNIPPET_FILES.pythonWebhook),
    rubySetup: read(DASHBOARD_DOCS_SNIPPET_FILES.rubySetup),
    rubyOptions: read(DASHBOARD_DOCS_SNIPPET_FILES.rubyOptions),
    rubyFirstEmail: read(DASHBOARD_DOCS_SNIPPET_FILES.rubyFirstEmail),
    rubyCalls: read(DASHBOARD_DOCS_SNIPPET_FILES.rubyCalls),
    rubyErrors: read(DASHBOARD_DOCS_SNIPPET_FILES.rubyErrors),
    rubyWebhook: read(DASHBOARD_DOCS_SNIPPET_FILES.rubyWebhook),
    goSetup: read(DASHBOARD_DOCS_SNIPPET_FILES.goSetup),
    goOptions: read(DASHBOARD_DOCS_SNIPPET_FILES.goOptions),
    goFirstEmail: read(DASHBOARD_DOCS_SNIPPET_FILES.goFirstEmail),
    goCalls: read(DASHBOARD_DOCS_SNIPPET_FILES.goCalls),
    goErrors: read(DASHBOARD_DOCS_SNIPPET_FILES.goErrors),
    goWebhook: read(DASHBOARD_DOCS_SNIPPET_FILES.goWebhook),
    phpSetup: read(DASHBOARD_DOCS_SNIPPET_FILES.phpSetup),
    phpOptions: read(DASHBOARD_DOCS_SNIPPET_FILES.phpOptions),
    phpFirstEmail: read(DASHBOARD_DOCS_SNIPPET_FILES.phpFirstEmail),
    phpCalls: read(DASHBOARD_DOCS_SNIPPET_FILES.phpCalls),
    phpErrors: read(DASHBOARD_DOCS_SNIPPET_FILES.phpErrors),
    phpWebhook: read(DASHBOARD_DOCS_SNIPPET_FILES.phpWebhook),
    javaSetup: read(DASHBOARD_DOCS_SNIPPET_FILES.javaSetup),
    javaOptions: read(DASHBOARD_DOCS_SNIPPET_FILES.javaOptions),
    javaFirstEmail: read(DASHBOARD_DOCS_SNIPPET_FILES.javaFirstEmail),
    javaCalls: read(DASHBOARD_DOCS_SNIPPET_FILES.javaCalls),
    javaErrors: read(DASHBOARD_DOCS_SNIPPET_FILES.javaErrors),
    javaWebhook: read(DASHBOARD_DOCS_SNIPPET_FILES.javaWebhook),
    dotnetSetup: read(DASHBOARD_DOCS_SNIPPET_FILES.dotnetSetup),
    dotnetOptions: read(DASHBOARD_DOCS_SNIPPET_FILES.dotnetOptions),
    dotnetFirstEmail: read(DASHBOARD_DOCS_SNIPPET_FILES.dotnetFirstEmail),
    dotnetCalls: read(DASHBOARD_DOCS_SNIPPET_FILES.dotnetCalls),
    dotnetErrors: read(DASHBOARD_DOCS_SNIPPET_FILES.dotnetErrors),
    dotnetWebhook: read(DASHBOARD_DOCS_SNIPPET_FILES.dotnetWebhook),
    rustSetup: read(DASHBOARD_DOCS_SNIPPET_FILES.rustSetup),
    rustOptions: read(DASHBOARD_DOCS_SNIPPET_FILES.rustOptions),
    rustFirstEmail: read(DASHBOARD_DOCS_SNIPPET_FILES.rustFirstEmail),
    rustCalls: read(DASHBOARD_DOCS_SNIPPET_FILES.rustCalls),
    rustErrors: read(DASHBOARD_DOCS_SNIPPET_FILES.rustErrors),
    rustWebhook: read(DASHBOARD_DOCS_SNIPPET_FILES.rustWebhook),
    laravelMailer: read(DASHBOARD_DOCS_SNIPPET_FILES.laravelMailer),
    laravelSend: read(DASHBOARD_DOCS_SNIPPET_FILES.laravelSend),
    laravelFacade: read(DASHBOARD_DOCS_SNIPPET_FILES.laravelFacade),
    laravelWebhook: read(DASHBOARD_DOCS_SNIPPET_FILES.laravelWebhook),
  }
}

const startersDrawn = async (): Promise<DashboardDocsStarters> => {
  const items = await Promise.all(
    DASHBOARD_DOCS_STARTER_PICKS.map(async (pick) => {
      const drawn = await starterDrawn(pick)
      return {
        id: drawn.id,
        name: drawn.name,
        description: drawn.description,
        category: drawn.category,
        style: drawn.style,
        html: drawn.html,
      }
    }),
  )
  return {
    total: (await starterSpecs()).length,
    looks: DASHBOARD_STARTER_STYLE_ORDER.length,
    items,
  }
}

export const builtDocsReference = async (): Promise<DashboardDocsReference> => {
  const methods = dashboardMethods()
  const runs = new Map<string, DashboardDocsRun>()
  const hosted = new Map<string, DashboardDocsRun>()
  for (const method of methods) {
    runs.set(method.name, await docsRunOf(method))
    if (DASHBOARD_DOCS_HOSTED_CALLS.includes(method.name)) {
      hosted.set(method.name, await docsHostedRunOf(method))
    }
  }
  const { posts, secret } = await docsEventRun()
  return docsReferenceOf({
    methods,
    tools: dashboardToolMethods(),
    runs,
    hosted,
    posts,
    secret,
    snippets: snippetsRead(),
    starters: await startersDrawn(),
  })
}
