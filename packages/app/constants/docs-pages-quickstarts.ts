import { docsList, docsText, docsView } from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { DOCS_HEADS } from '@/constants/docs-heads'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_QUICKSTARTS: DocsPage = {
  ...DOCS_HEADS.QUICKSTARTS,
  sections: [
    {
      id: 'languages',
      title: 'Languages',
      blocks: [
        docsText(
          'A script and a client: the shortest way to a sent email. Each page also shows how to walk through a list, catch an error and check a webhook in that language.',
        ),
        docsView(DOCS_VIEWS.LANGUAGES),
      ],
    },
    {
      id: 'frameworks',
      title: 'Frameworks',
      blocks: [
        docsText(
          'A route that sends an email and a route that checks a webhook, in the shape your framework gives them.',
        ),
        docsView(DOCS_VIEWS.FRAMEWORKS),
      ],
    },
    {
      id: 'platforms',
      title: 'Platforms and sign-in',
      blocks: [
        docsText('Functions that run where you deploy them, and the emails of a sign-in library.'),
        docsView(DOCS_VIEWS.PLATFORMS),
      ],
    },
    {
      id: 'missing',
      title: 'Yours is not here',
      blocks: [
        docsList(
          'The API is plain HTTP, so any language that can send a request can send an email: <sending>Sending email</sending> has the request, and <api>API reference</api> every other one.',
          '<connections>Connect other tools</connections> covers n8n, Make, Zapier and a database that sends its own sign-in emails.',
          'A coding agent can write the code for you with the API as its tools: <mcp>MCP</mcp> says how to connect one.',
          'From a terminal or a CI job, use the <cli>command line</cli>.',
        ),
      ],
    },
  ],
}
