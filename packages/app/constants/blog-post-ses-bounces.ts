import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_SES_BOUNCES } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import {
  DOCS_BASH,
  DOCS_TEXT,
  DOCS_TS,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import { docsServerFrom } from '@/constants/docs-server-release'
import { SITE_SERVER_AMAZON_SES_VERSION } from '@/constants/site-server-versions'
import { blogDate } from '@/lib/blog'
import { homepageCount } from '@/lib/homepage-pricing'
import type { BlogPost } from '@/types/interfaces/blog'
import { EnvelopeSimple, Prohibit } from '@phosphor-icons/react'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_SES_BOUNCE_RATE: number = 0.02

export const BLOG_SES_COMPLAINT_RATE: number = 0.001

export const BLOG_SES_BOUNCES_MONTH: number = 10_000

export const BLOG_SES_BOUNCES_TRIED_ON: string = '2027-01-01'

export const BLOG_SES_BOUNCES_LIST_SINCE: string = '2019-11-25'

export const BLOG_SES_BOUNCES_HELP_PAGE: string =
  'https://repost.aws/knowledge-center/ses-resolve-account-review-pause'

export const BLOG_SES_BOUNCES_WHO: string = `aws sesv2 list-suppressed-destinations --reasons BOUNCE`

export const BLOG_SES_BOUNCES_ALARMS: string = `TOPIC=$(aws sns create-topic --name email-alarms --query TopicArn --output text)
aws sns subscribe --topic-arn $TOPIC --protocol email \\
  --notification-endpoint you@example.com

alarm() {
  aws cloudwatch put-metric-alarm --alarm-name ses-$1 --threshold $2 \\
    --namespace AWS/SES --metric-name Reputation.$1 \\
    --statistic Maximum --period 3600 --evaluation-periods 1 \\
    --comparison-operator GreaterThanOrEqualToThreshold \\
    --treat-missing-data ignore --alarm-actions $TOPIC
}

alarm BounceRate 0.02
alarm ComplaintRate 0.001`

export const BLOG_SES_BOUNCES_STATE: string = `aws sesv2 get-account --query EnforcementStatus
aws sesv2 get-account --query SuppressionAttributes.SuppressedReasons`

export const BLOG_SES_BOUNCES_SETUP: string = `NAME=email-events
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
TOPIC=$(aws sns create-topic --name $NAME --query TopicArn --output text)
QUEUE_URL=$(aws sqs create-queue --queue-name $NAME --query QueueUrl --output text)
QUEUE=arn:aws:sqs:$AWS_REGION:$ACCOUNT:$NAME

aws sns set-topic-attributes --topic-arn $TOPIC --attribute-name Policy --attribute-value '{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "ses.amazonaws.com" },
    "Action": "sns:Publish",
    "Resource": "'$TOPIC'",
    "Condition": { "StringEquals": { "AWS:SourceAccount": "'$ACCOUNT'" } }
  }]
}'

cat > queue.json <<EOF
{ "Policy": "{\\"Version\\":\\"2012-10-17\\",\\"Statement\\":[{\\"Effect\\":\\"Allow\\",\\"Principal\\":{\\"Service\\":\\"sns.amazonaws.com\\"},\\"Action\\":\\"sqs:SendMessage\\",\\"Resource\\":\\"$QUEUE\\",\\"Condition\\":{\\"ArnEquals\\":{\\"aws:SourceArn\\":\\"$TOPIC\\"}}}]}" }
EOF
aws sqs set-queue-attributes --queue-url $QUEUE_URL --attributes file://queue.json

aws sns subscribe --topic-arn $TOPIC --protocol sqs --notification-endpoint $QUEUE \\
  --attributes RawMessageDelivery=true

aws sesv2 create-configuration-set --configuration-set-name $NAME
aws sesv2 create-configuration-set-event-destination \\
  --configuration-set-name $NAME --event-destination-name $NAME \\
  --event-destination '{
    "Enabled": true,
    "MatchingEventTypes": ["BOUNCE", "COMPLAINT"],
    "SnsDestination": { "TopicArn": "'$TOPIC'" }
  }'
aws sesv2 put-email-identity-configuration-set-attributes \\
  --email-identity example.com --configuration-set-name $NAME`

export const BLOG_SES_BOUNCES_PROGRAM: string = `import { DeleteMessageCommand, ReceiveMessageCommand, SQSClient } from '@aws-sdk/client-sqs'

const sqs = new SQSClient()
const QueueUrl = process.env.QUEUE_URL

const neverAgain = async (address, reason) => {
  console.log(\`\${address} is off the list: \${reason}\`)
}

const handle = async ({ eventType, bounce, complaint }) => {
  if (eventType === 'Bounce' && bounce.bounceType === 'Permanent') {
    for (const { emailAddress } of bounce.bouncedRecipients) {
      await neverAgain(emailAddress, \`bounced, \${bounce.bounceSubType}\`)
    }
  }
  if (eventType === 'Complaint' && complaint.complaintFeedbackType !== 'not-spam') {
    for (const { emailAddress } of complaint.complainedRecipients) {
      await neverAgain(emailAddress, 'complained')
    }
  }
}

while (true) {
  const { Messages = [] } = await sqs.send(
    new ReceiveMessageCommand({ QueueUrl, MaxNumberOfMessages: 10, WaitTimeSeconds: 20 }),
  )
  for (const { Body, ReceiptHandle } of Messages) {
    if (Body.startsWith('{')) await handle(JSON.parse(Body))
    await sqs.send(new DeleteMessageCommand({ QueueUrl, ReceiptHandle }))
  }
}`

export const BLOG_SES_BOUNCES_PRINTED: string = `bounce@simulator.amazonses.com is off the list: bounced, General
complaint@simulator.amazonses.com is off the list: complained`

export const BLOG_POST_SES_BOUNCES: BlogPost = {
  slug: BLOG_SLUGS.SES_BOUNCES,
  title: () => `${AMAZON_SES_NAME} bounce and complaint rates, explained`,
  description: () =>
    'Keep bounces below 2% and complaints below 0.1%. What counts, what Amazon does above that, two alarms to set, and tested code that drops bad addresses.',
  published: '2027-01-01',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.EXPLAINERS, BLOG_TOPIC_IDS.GUIDES],
  tags: [BLOG_TAG_IDS.AMAZON_SES, BLOG_TAG_IDS.DELIVERABILITY],
  cover: {
    tone: FEATURE_TONES.GREEN,
    scene: BLOG_COVER_SCENES.GRID,
    icons: [Prohibit, EnvelopeSimple],
    words: [],
    stickers: [BLOG_COVER_STICKER_SES_BOUNCES],
  },
  links: BLOG_LINKS,
  tldr: () => [
    'Keep hard bounces below 2% and complaints below 0.1%. From 5% and 0.1% Amazon may review your account, and from 10% and 0.5% it may pause your sending.',
    'Only hard bounces to strangers count. A full mailbox, the mailbox simulator and your own verified domains do not.',
    "You cannot work the rate out yourself. Set an alarm on the number Amazon publishes, because Amazon's own warning goes to the address of the AWS account, where nobody may look.",
    'Take an address off your list at its first hard bounce or complaint. The code for that is below, and it needs no public address.',
    'Under review? Fix the cause, then answer the case Amazon opened. Once it agrees, only bounces after your fix count.',
  ],
  sections: () => [
    {
      id: 'two-numbers',
      title: 'The two numbers',
      blocks: [
        docsTable(
          'What Amazon asks for',
          ['Rate', 'Keep it below', 'What is counted'],
          [
            ['Bounces', '2%', 'Emails to an address that does not exist'],
            [
              'Complaints',
              '0.1%',
              'People who reported your email as spam, when their provider tells Amazon',
            ],
          ],
        ),
        docsText(
          `Of ${homepageCount(BLOG_SES_BOUNCES_MONTH)} emails, fewer than ${homepageCount(BLOG_SES_BOUNCES_MONTH * BLOG_SES_BOUNCE_RATE)} may bounce. Of ${homepageCount(BLOG_SES_BOUNCES_MONTH)} to providers that report back, fewer than ${homepageCount(BLOG_SES_BOUNCES_MONTH * BLOG_SES_COMPLAINT_RATE)} may be reported as spam. The second number is the hard one.`,
        ),
        docsText(
          'The guide to Amazon SES does not say at which rate Amazon acts, only "well above" these. A help page of Amazon does:',
        ),
        docsTable(
          'When Amazon may act',
          ['Rate', 'A review', 'A pause'],
          [
            ['Bounces', 'From 5%', 'From 10%'],
            ['Complaints', 'From 0.1%', 'From 0.5%'],
          ],
        ),
        docsText(
          'While your account is under review you can still send. If the rate is still high when the review ends, Amazon may pause all your sending. For something serious, or when the same thing has happened several times, it can pause you without a review.',
        ),
      ],
    },
    {
      id: 'what-counts',
      title: 'What counts and what does not',
      blocks: [
        docsTable(
          'What goes into the bounce rate',
          ['What happened', 'Bounce rate', 'Daily quota'],
          [
            ['The mailbox does not exist', 'Counts', 'Counts'],
            ['The mailbox is full', 'Does not', 'Counts'],
            ['It bounced at a domain you verified, such as your own', 'Does not', 'Counts'],
            ['A test with the mailbox simulator', 'Does not', 'Does not'],
            ['The address is on the suppression list of your account', 'Does not', 'Counts'],
            ["The address is on Amazon's own list for all customers", 'Counts if it bounces', 'Counts'],
          ],
        ),
        docsText(
          'The code in the bounce tells a missing mailbox from a full one. <bounceCodes>Bounce codes</bounceCodes> has both, and what to do.',
        ),
        docsText(
          'So your own sum will never match. Amazon also does not count a week or a month. It looks at a "representative volume" of what you usually send, which is different for each account, and it does not say how much that is.',
        ),
        docsText(
          'The complaint rate has a hole in it. It knows only the providers that report back, and Gmail does not. If many of your readers are there, look at the spam rate in Google Postmaster Tools as well.',
        ),
      ],
    },
    {
      id: 'alarms',
      title: 'Set two alarms today',
      blocks: [
        docsText(
          "Amazon's warning goes to the email address of the AWS account. Often that belongs to whoever opened the account years ago. These two alarms go to the people who send, at the numbers Amazon recommends.",
        ),
        docsCode(DOCS_BASH, BLOG_SES_BOUNCES_ALARMS),
        docsText(
          'Press the link in the email that follows, or nothing will arrive later. An alarm belongs to a Region, so set both in each one you send from.',
        ),
        docsText('Then ask your account two more questions:'),
        docsCode(DOCS_BASH, BLOG_SES_BOUNCES_STATE),
        docsList(
          '<b>The first</b> says `HEALTHY`, `PROBATION` while you are under review, or `SHUTDOWN` when you are paused. Do not read `SendingEnabled` for that. It says whether <b>you</b> turned sending off, and it stays true while Amazon has you paused. SES itself sends no event for a pause, so a program has to ask.',
          `<b>The second</b> should name \`BOUNCE\` and \`COMPLAINT\`. An account that used Amazon SES before ${blogDate(BLOG_SES_BOUNCES_LIST_SINCE)} has neither until you turn them on.`,
        ),
      ],
    },
    {
      id: 'suppression-lists',
      title: 'The list that protects you, and the one that does not',
      blocks: [
        docsTable(
          'Two suppression lists',
          ['What', 'The list of your account', "Amazon's own list"],
          [
            [
              'Who is on it',
              'Addresses that bounced for good or complained when you wrote to them',
              'Addresses that bounced for good for any customer lately',
            ],
            ['Can you read it?', 'Yes, and change it', 'No'],
            ['What the event says', '`OnAccountSuppressionList`', '`Suppressed`'],
            ['Does it count against you?', 'No', 'Yes, if the email bounces'],
          ],
        ),
        docsText(
          'The list of your account is a net, not a plan. Amazon stops the email and your rate stays clean, but your database still thinks this customer hears from you. And Amazon puts an address on it only after it has bounced or complained once. So take it out yourself as well.',
        ),
        docsText(
          "Your list goes before Amazon's. While it is on, Amazon tries an address even if it is on its own list, and what counts is a real bounce.",
        ),
      ],
    },
    {
      id: 'code',
      title: 'Code that drops bad addresses',
      blocks: [
        docsText(
          'Many guides let Amazon call your server for each bounce. Then your server needs a public address and has to be up. A queue needs neither. Amazon puts each event in, your program fetches it, and while the program is down the events wait there for four days.',
        ),
        docsText(
          'This makes the queue, and has the bounces and complaints of one domain put into it. Put your own domain in the last line, and set `AWS_REGION`.',
        ),
        { ...docsCode(DOCS_BASH, BLOG_SES_BOUNCES_SETUP), fold: true },
        docsText('Three things to know about its last command, before you run it:'),
        docsList(
          'It replaces the default configuration set of the domain, if it has one. Then add the event destination to that one instead.',
          'It holds for emails that name no configuration set. An address or a subdomain that you verified by itself needs the command too.',
          'If the policy of your app lists what it may use, allow it to send with `configuration-set/email-events` too. Otherwise Amazon refuses its emails from then on.',
        ),
        docsText(
          'And this is the program. Install `@aws-sdk/client-sqs`, set `QUEUE_URL` to the address of the queue, and start it with Node.js.',
        ),
        docsCode(DOCS_TS, BLOG_SES_BOUNCES_PROGRAM),
        docsText(
          'Put the line that changes your database into `neverAgain`. Then send one email to `bounce@simulator.amazonses.com` and one to `complaint@simulator.amazonses.com`. It prints:',
        ),
        docsCode(DOCS_TEXT, BLOG_SES_BOUNCES_PRINTED),
        docsText('Four things are easy to get wrong here.'),
        docsList(
          '<b>The first message is not an event.</b> Amazon writes one line of plain text into the queue to see whether it works. A program that reads everything as JSON stops right there.',
          '<b>Not every bounce is for good.</b> Only `Permanent` is. `Transient` can be a full mailbox or an out of office reply, so keep that address. But it can also be a domain that does not exist, so drop an address that comes back like this again and again. `Undetermined` means that Amazon does not know.',
          '<b>A complaint can name too many.</b> Most providers hide who complained. Amazon then lists everyone at that provider who got the email. Write to one person at a time, and there is one name on the list.',
          '<b>A complaint can be good news.</b> With `not-spam` somebody takes your email out of the spam folder. The program leaves those people on your list.',
        ),
        docsNote(
          `This was run on ${blogDate(BLOG_SES_BOUNCES_TRIED_ON)} against AWS's own emulator, with version 2.44.5 of its command line and Node.js 26. The emulator passes over the default configuration set of a domain, so there we named the set in each email. It was not run against a live account.`,
        ),
      ],
    },
    {
      id: 'under-review',
      title: 'If you are under review already',
      blocks: [
        docsSteps(
          '<b>Stop what caused it.</b> You may still send, and every new bounce makes it worse.',
          `<b>Find out who bounced.</b> Your events say it. If you kept none, start the queue now, and ask for the list of your account: \`${BLOG_SES_BOUNCES_WHO}\`. It names those that bounced while it was on. Amazon has no complete list for you.`,
          '<b>Fix the cause, not only the list.</b> Let new people confirm their address from now on. Do not ask your whole list to confirm while it bounces: Amazon advises against it, because that brings more bounces. Never buy or rent addresses, and keep mail to old ones a small part of what you send.',
          '<b>Answer the case</b> that Amazon opened in the Support Center. Say what caused it, what you have changed and why it will not come back. Amazon wants what is done, not what you plan.',
        ),
        docsText(
          'If Amazon agrees that the change helps, it counts only the bounces after that change. So first the fix, then the answer.',
        ),
      ],
    },
    {
      id: 'or-let-it',
      title: 'Or have it done for you',
      blocks: [
        docsText(
          `${docsServerFrom(SITE_SERVER_AMAZON_SES_VERSION)}, ${PRODUCT_NAME} sets this up in <amazonSes>your own AWS account</amazonSes>, with a queue as above, and keeps a <suppressions>suppression list</suppressions> for each workspace. It shows a bounce and a complaint rate too, but from its own count, so set the two alarms all the same. <postSesDashboards>Other dashboards for ${AMAZON_SES_NAME}</postSesDashboards> do parts of it, and some do them very well.`,
        ),
        docsText(
          'Still <postSesSandbox>in the sandbox</postSesSandbox>? Then build this first. You have to confirm that you deal with bounces before Amazon lets you out.',
        ),
      ],
    },
  ],
  references: [
    {
      title: 'Reputation metrics messages',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/reputationdashboardmessages.html',
      publisher: 'Amazon',
    },
    {
      title: 'Sending review process FAQs',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html',
      publisher: 'Amazon',
    },
    {
      title: 'Why is my Amazon SES sending account under review or paused?',
      url: BLOG_SES_BOUNCES_HELP_PAGE,
      publisher: 'AWS re:Post Knowledge Center',
    },
    {
      title: 'Creating reputation monitoring alarms using CloudWatch',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/reputationdashboard-cloudwatch-alarm.html',
      publisher: 'Amazon',
    },
    {
      title: 'Using the account-level suppression list',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/sending-email-suppression-list.html',
      publisher: 'Amazon',
    },
    {
      title: 'Using the global suppression list',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/sending-email-global-suppression-list.html',
      publisher: 'Amazon',
    },
    {
      title: 'Overview of suppression lists',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/suppression-lists.html',
      publisher: 'Amazon',
    },
    {
      title: 'Sending and monitoring transactional emails',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/getting-started-transactional.html',
      publisher: 'Amazon',
    },
    {
      title: 'Contents of event data that Amazon SES publishes to Amazon SNS',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/event-publishing-retrieving-sns-contents.html',
      publisher: 'Amazon',
    },
    {
      title: 'Recorded behaviour: the message SES writes to a new topic',
      url: 'https://github.com/aws/aws-emulator/blob/5ac9ca4514863742a47877532a41eca4ee03808e/issues/things-that-now-work/20261217T025403Z-kms-sesv2-ses-never-checks-the-sns-destination.md',
      publisher: 'AWS emulator',
    },
  ],
}
