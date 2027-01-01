import {
  DOCS_JSON,
  docsCode,
  docsList,
  docsText,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { docsServerFrom } from '@/constants/docs-server-release'
import { SITE_SERVER_CLOUDFLARE_VERSION } from '@/constants/site-server-versions'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { DASHBOARD_REQUEST_ID_HEADER } from '@repo/api/constants/dashboard'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import type { DocsPage } from '@/types/interfaces/docs'
import { DOCS_SAMPLE_LOGS_LIST } from '@/constants/docs-samples/logs.generated'

const errorNamed = (code: string) => DOCS_INDEX.errors.find((error) => error.code === code)

export const DOCS_ERROR_BODY: string = JSON.stringify(
  {
    error: {
      type: errorNamed('domain_taken')?.type ?? '',
      code: 'domain_taken',
      message: errorNamed('domain_taken')?.message ?? '',
      requestId: 'req_5f2c81d09ab3',
    },
  },
  null,
  2,
)

export const DOCS_PAGE_ERRORS: DocsPage = {
  ...DOCS_HEADS.ERRORS,
  sections: [
    {
      id: 'body',
      title: 'The answer of a failed request',
      blocks: [
        docsText('The status is `4xx` or `5xx`, and the body is one `error` object.'),
        docsCode(DOCS_JSON, DOCS_ERROR_BODY),
        docsList(
          '`code` is what went wrong. Branch on it: it stays the same when the wording changes.',
          '`message` says it in words, for a person. A wrong input names the field.',
          '`type` is the family the code belongs to.',
          `\`requestId\` names the request. It is also in the \`${DASHBOARD_REQUEST_ID_HEADER}\` header.`,
        ),
      ],
    },
    {
      id: 'logs',
      title: 'Find a failed request in the dashboard',
      blocks: [
        docsText(
          'Every request a key made is kept in the logs forever, with the reason when it was refused. Choose a step to see its screen.',
        ),
        docsWalkthrough(
          'Find a failed request in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Logs',
            text: 'Open Logs in the sidebar. Each row is one request with its status. Search by path, or narrow the list by key, status, method and date.',
            scene: DOCS_SCENES.LOGS,
            mark: DOCS_SCENE_MARKS.LOGS_LIST,
          },
          {
            id: 'reason',
            title: 'Read why it failed',
            text: 'Press a row. The page of the request names the code and the kind of the error, the key that asked and the request id.',
            scene: DOCS_SCENES.LOG,
            mark: DOCS_SCENE_MARKS.LOG_REASON,
          },
        ),
        docsText(
          'A program reads the same list. `outcome` keeps the requests that ended as `client_error` or `server_error`, `keyId` those of one key, `resourceId` those that made or changed one thing, such as an email, and `tool` the MCP calls of one tool.',
        ),
        docsExample(DOCS_SAMPLE_LOGS_LIST),
      ],
    },
    {
      id: 'kinds',
      title: 'Kinds of errors',
      blocks: [
        docsText(
          'Every error is one of these kinds, and the kind decides the status. Where nothing more exact can be said, the kind is the code itself, as with `unauthorized`, `forbidden`, `not_found` and `validation_error`.',
        ),
        docsView(DOCS_VIEWS.KINDS),
      ],
    },
    {
      id: 'retry',
      title: 'What to try again',
      blocks: [
        docsList(
          'A `503` means a service behind the API did not answer, or is not connected. When the message says it is safe to try again, nothing was sent or charged.',
          'A `429` and `idempotency_busy` pass by themselves. Wait a little and repeat. The one exception is `writing_limit`, which lasts until the day ends in UTC.',
          'A `422`, `403`, `404` or any other `409` will fail the same way again. Change the request first.',
          `${docsServerFrom(SITE_SERVER_CLOUDFLARE_VERSION)}, one \`409\` is different: \`send_unsure\`. The service it sends through never said whether it took the email. See whether it arrived before you send it again. A repeat with the same idempotency key answers with that email when the server has learned of it meanwhile, and may send it twice when it has not.`,
          'When a send fails without an answer at all, repeat it with the same idempotency key. <sending>Sending email</sending> explains how.',
        ),
      ],
    },
    {
      id: 'codes',
      title: 'Every code',
      blocks: [
        docsText('These are the codes a method can answer with beyond the kinds above.'),
        docsText(
          'One of them is never the answer of a request. `topic_opted_out` is the `error` of one entry in the answer of a batch: that email was kept as `failed` and not sent, because nobody it was for gets its topic. <sending>Sending email</sending> explains it.',
        ),
        docsView(DOCS_VIEWS.ERRORS),
      ],
    },
  ],
}
