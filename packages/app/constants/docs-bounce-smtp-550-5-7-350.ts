import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_350: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-350'],
  {
    message: `550 5.7.350 Remote server returned message detected as spam -> 554 5.7.1
Message refused by SURBL check.`,
    means: [
      docsText(
        'Two servers speak in this line. On the left is Microsoft 365, which only says that the other side took your email for spam. On the right of the arrow is that other side, in its own words. In this example it asked SURBL, a list of bad websites, so a link in the email was the problem and not your server.',
      ),
      docsText(
        'The code 5.0.350 works the same way. Microsoft calls it a generic wrapper for errors that usually come from the email system of the recipient.',
      ),
    ],
    cause: [
      docsText(
        'Scroll down to "Diagnostic information for administrators" in the report. The original error stands there in full. Then look for it here:',
      ),
      docsTable(
        'What often stands behind the arrow',
        ['Behind the arrow', 'What it is about'],
        [
          [
            '`550 5.7.1 ... likely unsolicited email`',
            '<smtp550571Gmail>Gmail</smtp550571Gmail> takes the email for spam, even if SPF, DKIM and DMARC pass.',
          ],
          [
            '`550 5.7.26`',
            'Gmail found <smtp5505726>neither SPF nor DKIM</smtp5505726> for your domain.',
          ],
          [
            '`554 5.7.1 ... blocked using`',
            'The IP address of the sending server is on a <smtp554571Blocked>block list</smtp554571Blocked>.',
          ],
          [
            'The word SURBL, URL or link',
            'The address of a website in your email has a bad name.',
          ],
          [
            '`x-dg-ref header is too long`',
            'An Outlook message in Rich Text Format, with emails attached to it.',
          ],
          [
            '`policy violation detected (AS345)`',
            'An attachment with 20 or more files embedded in it.',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'message',
        title: 'If it is about this one message',
        blocks: [
          docsSteps(
            'Send a short email without links, pictures, signature and attachments to the same person.',
            'If it arrives, add the parts again one at a time. The one that brings the error back is the reason.',
            'Look at every link, in your signature too. Replace short links by the full address of the page.',
            'For the header that is too long, set the message format in Outlook to HTML. For AS345, take some of the embedded files out.',
          ),
        ],
      },
      {
        id: 'all',
        title: 'If all your mail comes back',
        blocks: [
          docsText(
            'Then it is about your domain or your account. An administrator should check in Microsoft 365 whether somebody else is sending through an account of yours, and whether the amount of mail has jumped lately. Check SPF and DKIM for your domain as well: <domains>how we set them up</domains> shows what the records look like.',
          ),
          docsText(
            'Support at Microsoft can typically do nothing here, as Microsoft says itself, because the decision was made by another company. Ask the recipient to have their administrator look for your message in the filter and let your address through.',
          ),
        ],
      },
    ],
    again:
      'Not the same message. Filters judge the content, so a copy gets the same verdict. A changed message may pass, and that is also the best way to find out what the filter disliked.',
    alike: [
      [
        '`550 5.7.367`',
        'Microsoft 365 again, with "not permitted to relay" behind it: <smtp554571Relay>relay access denied</smtp554571Relay>.',
      ],
      [
        '`550 5.7.520 ... AS(4810)`',
        'Outlook.com itself found spam in your message before it left.',
      ],
      [
        '`550 5.7.708`',
        'Nobody refused you yet: Microsoft 365 <smtp55057708>did not send it</smtp55057708>.',
      ],
    ],
    decoder:
      'The <toolBounceDecoder>decoder</toolBounceDecoder> looks behind the arrow for you and explains the inner error.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_SPAM_REPORT,
      BOUNCE_SOURCES.MICROSOFT_GMAIL_REPORT,
      BOUNCE_SOURCES.MICROSOFT_5_0_350,
      BOUNCE_SOURCES.MICROSOFT_LIST,
      BOUNCE_SOURCES.SURBL,
    ],
  },
)
