import { docsList, docsText, docsWalkthrough } from '@/constants/docs'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsPage } from '@/types/interfaces/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DOCS_SAMPLE_SUPPRESSIONS_CREATE,
  DOCS_SAMPLE_SUPPRESSIONS_LIST,
  DOCS_SAMPLE_SUPPRESSIONS_REMOVE,
} from '@/constants/docs-samples/suppressions.generated'

export const DOCS_PAGE_SUPPRESSIONS: DocsPage = {
  ...DOCS_HEADS.SUPPRESSIONS,
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Three steps manage the list without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Suppress an address in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'open',
            title: 'Open Suppressed',
            text: 'Open Emails in the sidebar and choose Suppressed in the filter beside the search. Then press Suppress address or `N`.',
            scene: DOCS_SCENES.SUPPRESSED,
            mark: DOCS_SCENE_MARKS.SUPPRESS_ADDRESS,
          },
          {
            id: 'add',
            title: 'Name the address',
            text: 'Type the address and press Enter. Nothing is sent to it from then on.',
            scene: DOCS_SCENES.SUPPRESSION_ADD,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'remove',
            title: 'Send to it again',
            text: 'Open the menu at the end of the row and choose Remove. An address that complained has no menu, because it stays on the list.',
            scene: DOCS_SCENES.SUPPRESSED_ADDED,
            mark: DOCS_SCENE_MARKS.SUPPRESSED_LIST,
          },
        ),
      ],
    },
    {
      id: 'reasons',
      title: 'Why an address is on it',
      blocks: [
        docsList(
          '`bounce`: mail to the address was refused for good.',
          '`complaint`: the person marked your mail as spam.',
          '`manual`: you put the address there.',
        ),
        docsText(
          'The list belongs to the workspace and is kept by the sending platform. On a server of your own, <selfHostingChoose>the way it sends</selfHostingChoose> decides who keeps it, and whether its workspaces share one list or have one each. An email to an address on it is not sent: it ends `failed`. With OpenEmail it is refused with `send_refused` instead, and nothing is kept.',
        ),
        docsExample(DOCS_SAMPLE_SUPPRESSIONS_LIST),
        docsAnswer(DOCS_SAMPLE_SUPPRESSIONS_LIST),
        docsText(
          'This list is read in pages with a cursor: send the `next` of one page as `cursor` to get the page after it. `connected` is `false` when sending is not connected on this server, and the list is then empty.',
        ),
      ],
    },
    {
      id: 'add',
      title: 'Stop sending to an address',
      blocks: [
        docsExample(DOCS_SAMPLE_SUPPRESSIONS_CREATE),
        docsText(
          'To bring a whole list, such as the bounces and complaints of the service you used before, <migrate>Move from another service</migrate> has a script that reads a CSV file.',
        ),
      ],
    },
    {
      id: 'remove',
      title: 'Send to an address again',
      blocks: [
        docsText(
          'Take the entry off the list by its id. An address that complained stays: its entry has `removable` set to `false`. On a server of your own that sends through Cloudflare Email, Cloudflare decides that for each entry, so one that complained may be `removable` there.',
        ),
        docsExample(DOCS_SAMPLE_SUPPRESSIONS_REMOVE),
      ],
    },
  ],
}
