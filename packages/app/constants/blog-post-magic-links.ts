import { DOCS_TS, docsCode, docsList, docsNote, docsTable, docsText } from '@/constants/docs'
import { BLOG_COVER_STICKER_MAGIC_LINKS } from '@/constants/blog-cover-stickers'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import type { BlogPost } from '@/types/interfaces/blog'
import { Link, LinkBreak } from '@phosphor-icons/react'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_LINKS } from '@/constants/blog-links'

export const BLOG_MAGIC_LINK_HANDLERS: string = `export const showSignIn = (request: Request): Response => {
  const token = new URL(request.url).searchParams.get('token') ?? ''
  return new Response(signInPage(token), {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  })
}

export const signIn = async (request: Request): Promise<Response> => {
  const form = await request.formData()
  const person = await useTokenOnce(String(form.get('token')))
  if (!person) return new Response('This link was already used.', { status: 410 })
  return startSession(person)
}`

export const BLOG_POST_MAGIC_LINKS: BlogPost = {
  slug: BLOG_SLUGS.MAGIC_LINKS,
  title: () => 'Why magic links expire before anyone clicks',
  description: () =>
    'Mail scanners open the links in a message before its reader does, and a one-time link is then used up. How to tell, two fixes that hold, and three that do not.',
  published: '2026-12-22',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.EXPLAINERS, BLOG_TOPIC_IDS.GUIDES],
  tags: [BLOG_TAG_IDS.SECURITY, BLOG_TAG_IDS.DELIVERABILITY],
  cover: {
    tone: FEATURE_TONES.NEUTRAL,
    scene: BLOG_COVER_SCENES.SWAP,
    icons: [Link, LinkBreak],
    words: [],
    stickers: [BLOG_COVER_STICKER_MAGIC_LINKS],
  },
  links: BLOG_LINKS,
  tldr: () => [
    '"This link has expired" often means that a machine opened it first. Company mail systems follow links to check them, before the message is delivered.',
    'The sign is a pattern: everybody at one company fails, and everybody else gets in.',
    'Fix it with a page that asks for one press of a button, or with a code to type.',
    'A longer lifetime does not help, because the link was used and is not old.',
    'The same scanners will unsubscribe your readers if opening a link is enough to do it.',
  ],
  sections: () => [
    {
      id: 'first-click',
      title: 'The first click was a machine',
      blocks: [
        docsText(
          'Somebody asks to sign in. Your server sends a link that works once. They open it ten seconds later and read that it has expired. They try again, and it happens again.',
        ),
        docsText(
          'Between your server and their inbox stands a program that looks for dangerous links, and the surest way to judge a link is to open it. With Safe Links in Microsoft Defender, Microsoft writes that "URLs are scanned prior to message delivery". The scanner opened the link, your server saw a valid token and signed the scanner in. By the time the person arrives, the token is spent.',
        ),
        docsText(
          'Services that sell sign-in know this well. Supabase describes the case in its docs with the error people see, "Token has expired or is invalid". Stytch writes that most security scanners "will inspect and click on any links present in emails". Descope has a condition made for it.',
        ),
      ],
    },
    {
      id: 'tell',
      title: 'How to tell that this is it',
      blocks: [
        docsList(
          '<b>Who fails.</b> Everybody at one company, while people with a private mailbox get in.',
          '<b>When.</b> The token is used within seconds of the message being accepted, sooner than a person could read it.',
          '<b>From where.</b> The request that used it often comes from a data centre, sometimes in another country.',
          '<b>How often.</b> The same address is asked for twice or more, at times first with `HEAD` and then with `GET`.',
        ),
        docsText(
          'Log the time and the method of the request that uses a token, and one look at the log answers the question.',
        ),
      ],
    },
    {
      id: 'rule',
      title: 'Opening a page should change nothing',
      blocks: [
        docsText(
          'The scanner did nothing wrong. HTTP divides its methods into safe ones, which only read, and the rest. `GET` is safe, and that is what lets search engines, link previews and scanners open any page. The standard says what follows for the other side: when an address performs an action, its owner "MUST disable or disallow that action when it is accessed using a safe request method".',
        ),
        docsText(
          'A link that signs a person in the moment it is opened breaks that rule. It works until somebody opens it to look.',
        ),
      ],
    },
    {
      id: 'fix',
      title: 'Two fixes that hold',
      blocks: [
        docsTable(
          'A link that signs in, next to two that survive a scanner',
          [
            'What the email carries',
            'Survives a scanner',
            'Works on another device',
            'What it asks',
          ],
          [
            [
              'A link that signs in when opened',
              'No',
              'Signs in the device that opens it',
              'One press',
            ],
            [
              'A link to a page with a button',
              'Yes',
              'Signs in the device that opens it',
              'Two presses',
            ],
            [
              'A code of six digits',
              'Yes',
              'Yes, it is typed where you started',
              'Typing six digits',
            ],
          ],
        ),
        docsText(
          '<b>A page with a button.</b> The link opens a page that says who is signing in and has one button. Only the button uses the token, with a `POST`. A scanner that opens the page has used nothing.',
        ),
        docsCode(DOCS_TS, BLOG_MAGIC_LINK_HANDLERS),
        docsText(
          'Do not press the button with a script when the page loads. A scanner may run scripts too, and then you are back where you began.',
        ),
        docsText(
          '<b>A code.</b> There is no link, so there is nothing to open. It also signs in the right device: a person who reads mail on their phone types the code on the laptop they started from. Keep it short-lived, allow a handful of guesses, and say in the message that nobody from your team will ever ask for it.',
        ),
      ],
    },
    {
      id: 'no-help',
      title: 'Three that do not',
      blocks: [
        docsList(
          '<b>A longer lifetime.</b> The link was used. An hour or a day changes nothing.',
          '<b>A list of scanners to ignore.</b> Their addresses change, and a scanner has good reason not to give its name: a dangerous page would show it something harmless.',
          '<b>Ignoring requests for the headers.</b> It helps with the scanners that ask with `HEAD` and stop there. The ones that open the page still spend the token.',
        ),
      ],
    },
    {
      id: 'unsubscribe',
      title: 'The same trap in an unsubscribe link',
      blocks: [
        docsText(
          'A link that unsubscribes when it is opened loses you readers who never asked to go. RFC 8058 was written for that. It names software that opens links by itself as the cause, and has the mail program send a `POST` for a real unsubscribe.',
        ),
        docsText(
          `In ${PRODUCT_NAME} opening the link shows a page that asks, and only its button or the unsubscribe button of the reader's mail program does it. <broadcasts>Broadcasts</broadcasts> get this without any work of yours.`,
        ),
      ],
    },
    {
      id: 'ours',
      title: 'What we chose',
      blocks: [
        docsText(
          `You sign in to ${PRODUCT_NAME} with six digits that come by mail. The code lasts ten minutes and allows five guesses, and the message holds nothing a scanner could use up.`,
        ),
        docsNote(
          'You can test your own flow without a scanner. Send yourself the link, open it once with `curl`, then open it in your browser. If the browser says it is used up, so will somebody at your next customer.',
        ),
      ],
    },
  ],
  references: [
    {
      title: 'Safe Links in Microsoft Defender for Office 365',
      url: 'https://learn.microsoft.com/en-us/defender-office-365/safe-links-about',
      publisher: 'Microsoft',
    },
    {
      title: 'Email templates: email prefetching',
      url: 'https://supabase.com/docs/guides/auth/auth-email-templates',
      publisher: 'Supabase',
    },
    {
      title: 'Email Magic Links: email security scanners',
      url: 'https://stytch.com/docs/consumer-auth/authentication/magic-links/overview',
      publisher: 'Stytch',
    },
    {
      title: 'Checking for email scanners',
      url: 'https://docs.descope.com/flows/use-cases/email-scanner',
      publisher: 'Descope',
    },
    {
      title: 'RFC 9110: HTTP Semantics, section 9.2.1',
      url: 'https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.1',
      publisher: 'IETF',
    },
    {
      title: 'RFC 8058: one-click unsubscribe',
      url: 'https://www.rfc-editor.org/rfc/rfc8058.html',
      publisher: 'IETF',
    },
  ],
}
