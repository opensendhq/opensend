import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsList, docsSteps, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_606: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-606'],
  {
    message: `550 5.7.606 Access denied, banned sending IP [192.0.2.10]. To request removal
from this list please visit https://sender.office.com/ and follow the directions.`,
    means: [
      docsText(
        'Microsoft 365 keeps a list of IP addresses it takes no mail from. It holds for every organization with its mail there, so this recipient did nothing, and the others will not get your email either. All numbers from 5.7.606 to 5.7.649 mean the same. Outlook.com and Hotmail have a list of their own.',
      ),
    ],
    cause: [
      docsText('Take the address in the brackets and find out whose it is.'),
      docsList(
        'The server is yours: something on it sent spam, or the address had a bad name before you got it. Read the mail log of the past days and look for an account or a website that sent far more than usual.',
        'The address belongs to a hosting company or an email service: another customer on it may be the reason. Send them the report, since they have to stop that customer and ask for the removal.',
        'The code is 5.7.511: Microsoft wants to look into the case first. The form does not work for it.',
        'The code is 5.7.513 or 5.7.507: only this one organization blocks you, on a list it keeps itself. Ask the recipient to have you taken off.',
      ),
      docsText(
        'Look the address up at Spamhaus too. Hosting company Hetzner has seen that Microsoft blocks what is listed there, and then you have to begin <smtp554571Blocked>with that list</smtp554571Blocked>.',
      ),
    ],
    fixes: [
      {
        id: 'portal',
        title: 'Use the delist portal',
        blocks: [
          docsSteps(
            'Stop the cause. Microsoft blocks the address again if the spam goes on.',
            'Open <delist>sender.office.com</delist> and enter the email address that got the report and the IP address from it. It takes one of each per visit.',
            'Open the email Microsoft sends you and follow the link in it.',
            'Press Delist IP.',
          ),
          docsText(
            'The removal can take 24 hours or longer, says Microsoft. Send one test after that time, and the rest when it has arrived.',
          ),
        ],
      },
      {
        id: 'by-hand',
        title: 'For 5.7.511, write to Microsoft',
        blocks: [
          docsText(
            'Forward the report to delist@microsoft.com, with the whole code and the IP address in it. Microsoft says that it answers within 48 hours and tells you the next steps. The text `blocked using Blocklist 1` asks for the same.',
          ),
        ],
      },
    ],
    again:
      'Only after the address is off the list. Until then every try gets the same answer and shows Microsoft more traffic from a blocked address. If the email cannot wait, send it through another service, from an address that is not blocked.',
    alike: [
      [
        '`550 5.7.1 ... block list (S3150)`',
        'The list of <smtp550S3140>Outlook.com, Hotmail and Live</smtp550S3140>, with another form.',
      ],
      [
        '`451 4.7.500` to `4.7.699`',
        'Microsoft 365 <smtp451471>slows an unfamiliar sender down</smtp451471>. It passes by itself.',
      ],
      [
        '`550 5.7.708`',
        'Your own Microsoft 365 <smtp55057708>may not send yet</smtp55057708>.',
      ],
      [
        '`554 5.7.1 ... blocked using zen.spamhaus.org`',
        'A public block list, used by many servers.',
      ],
    ],
    decoder:
      'The <toolBounceDecoder>bounce message decoder</toolBounceDecoder> also finds the IP address in a long report.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_DELIST,
      BOUNCE_SOURCES.MICROSOFT_LIST,
      BOUNCE_SOURCES.MICROSOFT_5_7_1,
      BOUNCE_SOURCES.HETZNER,
    ],
    links: { delist: 'https://sender.office.com/' },
  },
)
