import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_SES_SANDBOX } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import {
  DOCS_BASH,
  DOCS_TEXT,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import type { BlogPost } from '@/types/interfaces/blog'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_SES_SANDBOX_STATE: string = `aws sesv2 get-account --query \\
  '{out: ProductionAccessEnabled, review: Details.ReviewDetails.Status, quota: SendQuota}'`

export const BLOG_SES_SANDBOX_ASK: string = `aws sesv2 put-account-details \\
  --production-access-enabled \\
  --mail-type TRANSACTIONAL \\
  --website-url https://example.com \\
  --additional-contact-email-addresses you@example.com \\
  --contact-language EN`

export const BLOG_SES_SANDBOX_ANSWER: string = `We run example.com, an online shop for bicycle parts.

What we send: order confirmations, shipping notices and password resets.
Each goes to one person, after something that person did on our site.
We send no newsletter and have never bought a list.

How much: about 300 emails a day now, 2,000 before Christmas.

Who gets them: customers who typed their address at checkout or at sign-up.
We confirm the address by email before an account can be used.

Bounces and complaints: both reach us through SNS within seconds.
We stop writing to an address after its first hard bounce or complaint.
The suppression list of our account is on for both.

Example of an email, as an attachment: order-confirmation.pdf
Privacy policy: https://example.com/privacy`

export const BLOG_SES_SANDBOX_TEST: string = `aws sesv2 send-email \\
  --from-email-address hello@example.com \\
  --destination ToAddresses=bounce@simulator.amazonses.com \\
  --content 'Simple={Subject={Data=Test},Body={Text={Data=Test}}}'`

export const BLOG_SES_SANDBOX_REFUSAL: string =
  'https://repost.aws/questions/QUEuBQVe_TQGOj8E3ommLGbg/request-for-ses-production-access-getting-denied-twice'

export const BLOG_SES_SANDBOX_ADVICE: string =
  'https://repost.aws/questions/QUyU0rz9aaSGelp75JN8-A2A/ses-production-access-request-denied-need-guidance'

export const BLOG_SES_SANDBOX_WEDDING: string =
  'https://repost.aws/questions/QUnJbQmkV7RJKrJsXFM19puQ/why-is-my-compliant-ses-request-being-rejected-for-a-simple-personal-use-case'

export const BLOG_POST_SES_SANDBOX: BlogPost = {
  slug: BLOG_SLUGS.SES_SANDBOX,
  title: () => `How to get out of the ${AMAZON_SES_NAME} sandbox`,
  description: () =>
    'What the sandbox stops, what to have ready before you ask Amazon for production access, the request in the console or by command, and what to do after a no.',
  published: '2027-01-01',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.GUIDES],
  tags: [BLOG_TAG_IDS.AMAZON_SES, BLOG_TAG_IDS.TESTING],
  cover: {
    tone: FEATURE_TONES.VIOLET,
    scene: BLOG_COVER_SCENES.CODE,
    icons: [HomepageMarkAmazonSes],
    words: [],
    stickers: [BLOG_COVER_STICKER_SES_SANDBOX],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `A new ${AMAZON_SES_NAME} account is in the sandbox: 200 emails in 24 hours, one a second, and only to addresses and domains you verified, or to Amazon's test addresses.`,
    'You leave it by asking for production access, in the console or with one command. Amazon gives a first answer within 96 hours.',
    'The form has no field to describe what you send any more, so your website has to say it. Verify your domain before you ask.',
    'The first answer can be a question. Reply in the same case, with facts.',
    'Each Region has a sandbox of its own. Ask in the one you will send from.',
  ],
  sections: () => [
    {
      id: 'what-it-stops',
      title: 'What the sandbox stops',
      blocks: [
        docsText(
          'You set everything up, you send the first email to a customer, and Amazon refuses it: "Email address is not verified." Nothing is broken. Every account starts like this, so that nobody can open one and send spam an hour later.',
        ),
        docsTable(
          'In the sandbox and out of it',
          ['What', 'In the sandbox', 'With production access'],
          [
            ['Who you may write to', 'Addresses and domains you verified, and the mailbox simulator', 'Anyone'],
            ['Emails in 24 hours', '200', 'Your own quota, which can grow'],
            ['Emails a second', '1', 'Your own rate'],
            ['Who you may write from', 'Only what you verified', 'Only what you verified'],
            ['Changing the suppression list by API', 'No', 'Yes'],
          ],
        ),
        docsText(
          'Almost everything else works, so you can build and test it before you ask. This says where you stand:',
        ),
        docsCode(DOCS_BASH, BLOG_SES_SANDBOX_STATE),
      ],
    },
    {
      id: 'before-you-ask',
      title: 'Have this ready first',
      blocks: [
        docsText(
          'While Amazon looks at your request you cannot change it. So put these in order before you send it.',
        ),
        docsList(
          '<b>A verified domain.</b> Verify the domain you will send from, not one address of it. Amazon says itself that this gets a request approved sooner.',
          '<b>A website that explains itself.</b> The form used to ask for a description of what you send. It does not any more, and Amazon marks that field of its API as deprecated. What is left is the address of your website. A person who opens it should see what you do, who you are and a privacy policy. A page that says "coming soon" answers nothing.',
          '<b>A reason why people hear from you.</b> You will have to confirm that you write only to people who asked for it.',
          '<b>A way to deal with bounces and complaints.</b> You confirm that one too, and Amazon may ask for details. <postSesBounces>Here is one that takes a page of code</postSesBounces>.',
        ),
      ],
    },
    {
      id: 'ask',
      title: 'Ask for production access',
      blocks: [
        docsSteps(
          'Open the SES console and choose the Region you will send from. The sandbox belongs to the Region, and so does the permission to leave it.',
          'Choose <b>Account dashboard</b>, then <b>View Get set up page</b> in the warning at the top, then <b>Request production access</b>.',
          'Choose <b>Transactional</b> or <b>Marketing</b>, whichever most of your email is. Sign-in codes and receipts are transactional. A newsletter is marketing.',
          'Give the address of your website, and up to four email addresses for the answer. Use ones somebody reads.',
          'Tick the box about bounces and about people who asked to hear from you, and press <b>Submit request</b>.',
        ),
        docsText('The same request as a command:'),
        docsCode(DOCS_BASH, BLOG_SES_SANDBOX_ASK),
        docsText(
          'Amazon promises a first answer within 96 hours, and that answer can be a question. The command from above shows `PENDING` while it waits, then `GRANTED` or `DENIED`.',
        ),
      ],
    },
    {
      id: 'if-they-ask',
      title: 'When Amazon asks for more',
      blocks: [
        docsText(
          'Then you get the room to write that the form does not give you, in a support case. Be concrete. Whoever reads it decides whether your mail could hurt the other customers who send from the same addresses, and a number tells them more than a promise.',
        ),
        docsCode(DOCS_TEXT, BLOG_SES_SANDBOX_ANSWER, 'An example. Change every line that is not true for you.'),
        docsText(
          'Write only what you really do. If you have no confirmation email yet, build it first and then say so.',
        ),
      ],
    },
    {
      id: 'denied',
      title: 'When the answer is no',
      blocks: [
        docsText(
          'It tends to come without a reason. One customer posted theirs: "We reviewed your request and determined that your use of Amazon SES could have a negative impact on our service." It went on to say that for security they could give no details.',
        ),
        docsText(
          'The first refusal in that thread had a plain cause, though: nothing was verified yet. Elsewhere on the same forum, an experienced member lists what usually goes wrong. Too little detail about the use, no proof of clean sending before, and worries about spam. Look at these before you write back:',
        ),
        docsList(
          'Does the website open, and does it show what you would send?',
          'Is the domain verified, and did you write from it? An address at Gmail says little about a business.',
          'Did you name the kinds of email and a number? "About 300 a day" is an answer. "Transactional" is not.',
          'Did you say how people get on your list, how they leave it, and what you do with a bounce?',
          'Does the number fit the business? A million emails a month from a new shop needs a reason.',
        ),
        docsText(
          'Answer in the case that is open, and do not send the same words again. If the command shows `FAILED`, Amazon never got your request, and you can send it again.',
        ),
        docsText(
          'Amazon does not have to say yes. On the forum somebody with a wedding website tells of a no without a reason. If your project cannot wait, plan for a second service now. <postThreeServices>Resend and Cloudflare have no such request</postThreeServices>, though Resend stops at 100 emails a day on its free plan, and Cloudflare starts new accounts with a low limit.',
        ),
      ],
    },
    {
      id: 'meanwhile',
      title: 'What you can do while you wait',
      blocks: [
        docsText(
          "Amazon runs five addresses that behave like real mailboxes. They work in the sandbox, they do not count towards the 200, and they leave your bounce rate alone. You pay for them as for any email.",
        ),
        docsTable(
          'The mailbox simulator',
          ['Address', 'What happens'],
          [
            ['`success@simulator.amazonses.com`', 'The email is delivered'],
            ['`bounce@simulator.amazonses.com`', 'It bounces for good, as if nobody had that address'],
            ['`complaint@simulator.amazonses.com`', 'It is delivered and then marked as spam'],
            ['`ooto@simulator.amazonses.com`', 'It is delivered, and an out of office reply comes back'],
            ['`suppressionlist@simulator.amazonses.com`', 'It bounces because the address is on a suppression list'],
          ],
        ),
        docsCode(DOCS_BASH, BLOG_SES_SANDBOX_TEST),
        docsList(
          '<b>Your own team.</b> Verify the domain of your company, and everyone at it can receive test emails.',
          "<b>No account at all.</b> AWS publishes an emulator of its services that runs on your machine. We sent to all five addresses there and heard back from each. It is good for your code and your tests. Amazon itself warns against proving permissions with it.",
        ),
      ],
    },
    {
      id: 'after',
      title: 'After the yes',
      blocks: [
        docsList(
          '<b>You have a quota, not no limit.</b> It counts the last 24 hours, and it counts recipients: one email to ten people is ten.',
          '<b>It can grow by itself</b> when you get close to it, with mail that people want and few bounces and complaints. For a jump, such as a launch, ask under Service Quotas. Amazon answers that within 24 hours, or later if it has questions.',
          '<b>Other Regions are still in the sandbox.</b> A second Region needs a second request and has its own quota, and you verify your domain there too.',
          '<b>You can lose it again.</b> With too many bounces or complaints Amazon reviews the account and may pause it. <postSesBounces>The two numbers to watch</postSesBounces>.',
        ),
        docsNote(
          `${PRODUCT_NAME} has nothing to do with this decision. If you run it on a server of your own and send through <amazonSes>your own AWS account</amazonSes>, that account needs production access before it can write to your customers. <amazonSesDocs>The guide</amazonSesDocs> says when to ask.`,
        ),
        docsText(
          `Before you ask at all, see whether the price is what you think: <postSesPricing>a new account pays more than many guides say</postSesPricing>.`,
        ),
      ],
    },
  ],
  references: [
    {
      title: 'Request production access',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html',
      publisher: 'Amazon',
    },
    {
      title: 'PutAccountDetails',
      url: 'https://docs.aws.amazon.com/ses/latest/APIReference-V2/API_PutAccountDetails.html',
      publisher: 'Amazon',
    },
    {
      title: 'Using the mailbox simulator',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/send-an-email-from-console.html',
      publisher: 'Amazon',
    },
    {
      title: 'Increasing your sending quotas',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/manage-sending-quotas-request-increase.html',
      publisher: 'Amazon',
    },
    {
      title: 'Sending review process FAQs',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html',
      publisher: 'Amazon',
    },
    {
      title: 'A request denied twice, a public question',
      url: BLOG_SES_SANDBOX_REFUSAL,
      publisher: 'AWS re:Post',
    },
    {
      title: 'Production access denied, with an answer',
      url: BLOG_SES_SANDBOX_ADVICE,
      publisher: 'AWS re:Post',
    },
    {
      title: 'A request denied for a wedding website',
      url: BLOG_SES_SANDBOX_WEDDING,
      publisher: 'AWS re:Post',
    },
    {
      title: 'What is the AWS emulator?',
      url: 'https://docs.aws.amazon.com/emulator/latest/userguide/what-is-service.html',
      publisher: 'Amazon',
    },
  ],
}
