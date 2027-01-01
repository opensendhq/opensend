import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_421_4_7_28: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-421-4-7-28'],
  {
    message: `421 4.7.28 Gmail has detected an unusual rate of unsolicited email
originating from your DKIM domain example.com. To protect our users from spam,
email sent from your domain has been temporarily rate limited.`,
    means: [
      docsText(
        'Gmail takes only so much mail from one sender in a given time, and it counts for each domain and for each IP address. You went over that number. Nothing is lost yet: `421` means later, and your mail server keeps the emails in its queue.',
      ),
    ],
    cause: [
      docsText('The text names what was counted:'),
      docsTable(
        'What 421 4.7.28 limits',
        ['The text says', 'Whose limit it is'],
        [
          [
            '`your IP address`',
            'The limit of the address. Everybody who sends from it shares it, and all of them have to stop.',
          ],
          ['`your IP Netblock`', 'The limit of the addresses around yours, so your neighbours count as well.'],
          [
            '`your DKIM domain` or `your SPF domain`',
            'The limit of your domain, whichever server sends for it.',
          ],
          ['`one of your URL domains`', 'The limit of a domain that your emails link to.'],
          [
            '`the same Message-ID`',
            'A program hands over one and the same message too often. Look for a retry without an end.',
          ],
        ],
      ),
      docsText(
        'If the text names none of them, Google says to assume that the IP address, SPF and DKIM are all over their limit. Then ask what was different today: a larger campaign, an imported list, or an account or a website that somebody else uses to send spam.',
      ),
    ],
    fixes: [
      {
        id: 'stop',
        title: 'Stop, then start slowly',
        blocks: [
          docsText('These are the steps Google gives for this error:'),
          docsSteps(
            'Send nothing to Gmail for at least 10 minutes.',
            'Use that time to find the cause.',
            'Send again over one single connection.',
            'If that is refused, wait another 10 minutes before the next try.',
            'If it works, add one connection after the other until you have as many as you need.',
          ),
          docsText(
            'In Postfix, `smtp_destination_concurrency_limit = 1` in `main.cf` keeps it to one connection for each domain. With an email service you cannot set that yourself, so pause the campaign and send it in parts.',
          ),
        ],
      },
      {
        id: 'prevent',
        title: 'Keep it from coming back',
        blocks: [
          docsList(
            'Send at an even pace and not in bursts. Google names doubling the amount at once as a reason for a limit.',
            'Start a new domain or IP address with little mail to the people who read you most.',
            'Google advises a different IP address for each kind of mail, such as account mail and promotions. Then a campaign uses up the limit of its own address.',
            'Keep the spam rate in Postmaster Tools below 0.10%, and take people off the list who no longer open your mail.',
          ),
        ],
      },
    ],
    again:
      'Yes, but later and by itself. A mail server normally keeps trying for several days before it gives up. Do not push the whole queue out by hand, because that sends everything at once, which is what Gmail objected to.',
    alike: [
      ['`550 5.7.28`', 'The same limit as a final refusal. Your server does not try again.'],
      [
        '`421 4.7.0 ... very low reputation`',
        'Not too fast, but not trusted. The way out is a <smtp550571Gmail>better reputation</smtp550571Gmail>.',
      ],
      ['`450 4.2.1`', 'One person gets too much mail at the moment, from you or from others.'],
      [
        '`550 5.4.5`',
        'Your own Google account has used up its limit for the day, 500 emails for a personal one.',
      ],
      ['`421 4.7.0 [TSS04]`', 'The same kind of limit <smtp421470Tss04>at Yahoo and AOL</smtp421470Tss04>.'],
    ],
    decoder:
      'To see which limit a line of your log means, paste it into the <toolBounceDecoder>bounce message decoder</toolBounceDecoder>.',
    sources: [
      BOUNCE_SOURCES.GOOGLE_LIST,
      BOUNCE_SOURCES.GOOGLE_GUIDELINES,
      BOUNCE_SOURCES.GOOGLE_LIMITS,
      BOUNCE_SOURCES.POSTFIX_PARAMETERS,
      BOUNCE_SOURCES.RFC_5321_RETRIES,
    ],
  },
)
