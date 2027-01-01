import type { DocsPageHead } from '@/types/interfaces/docs'
import type { DocsBounceGroups, DocsBounceHead } from '@/types/interfaces/docs-bounces'
import type { DocsBounceGroup } from '@/types/types/docs-bounces'

export const DOCS_BOUNCE_GROUPS: DocsBounceGroups = {
  GMAIL: 'gmail',
  MICROSOFT: 'microsoft',
  YAHOO: 'yahoo',
  ANY: 'any',
}

export const DOCS_BOUNCE_GROUP_ORDER: DocsBounceGroup[] = [
  DOCS_BOUNCE_GROUPS.GMAIL,
  DOCS_BOUNCE_GROUPS.MICROSOFT,
  DOCS_BOUNCE_GROUPS.YAHOO,
  DOCS_BOUNCE_GROUPS.ANY,
]

export const DOCS_BOUNCE_GROUP_TITLES: Record<DocsBounceGroup, string> = {
  [DOCS_BOUNCE_GROUPS.GMAIL]: 'Gmail',
  [DOCS_BOUNCE_GROUPS.MICROSOFT]: 'Microsoft 365 and Outlook.com',
  [DOCS_BOUNCE_GROUPS.YAHOO]: 'Yahoo and AOL',
  [DOCS_BOUNCE_GROUPS.ANY]: 'Any mail server',
}

export const DOCS_BOUNCE_HUB: DocsPageHead = {
  slug: 'bounce-codes',
  label: 'Bounce codes',
  title: 'Bounce codes: what the error in your email means',
  lede: 'The first digit tells you whether to try again: 4 is temporary, 5 is final. The sentence behind the code tells you why. Find your code in the tables below, or paste the whole message into the decoder.',
  meta: {
    title: 'SMTP bounce codes and what they mean',
    description:
      'Every common bounce code of Gmail, Microsoft 365, Outlook.com, Yahoo and other mail servers, with what it means and what to do about it in plain words.',
  },
}

export const DOCS_BOUNCE_HEADS: Record<string, DocsBounceHead> = {
  'smtp-550-5-7-26': {
    slug: 'smtp-550-5-7-26',
    label: '550 5.7.26',
    group: DOCS_BOUNCE_GROUPS.GMAIL,
    title: '550 5.7.26: Gmail wants the sender authenticated',
    lede: 'Gmail refused the email because neither SPF nor DKIM proved that it comes from your domain. Turn on DKIM where you send from, or list that server in your SPF record, then send the email again.',
    meta: {
      title: '550 5.7.26: Gmail blocks unauthenticated mail',
      description:
        'Gmail refuses an email with 550 5.7.26 when neither SPF nor DKIM passes. See which of the two failed and which DNS record to add or correct.',
    },
  },
  'smtp-550-5-7-1-gmail': {
    slug: 'smtp-550-5-7-1-gmail',
    label: '550 5.7.1 at Gmail',
    group: DOCS_BOUNCE_GROUPS.GMAIL,
    title: '550 5.7.1: Gmail blocked your message',
    lede: 'Gmail uses this code for several refusals, and the sentence behind it says which one is yours. Most often it is that your message is likely unsolicited email: Gmail took it for spam because of its content or because of who sent it.',
    meta: {
      title: '550 5.7.1 at Gmail: likely unsolicited email',
      description:
        'Gmail answers 550 5.7.1 when a message looks like spam, when the sender has a bad name or when a header is wrong. Find your sentence and what to change.',
    },
  },
  'smtp-550-5-7-25': {
    slug: 'smtp-550-5-7-25',
    label: '550 5.7.25',
    group: DOCS_BOUNCE_GROUPS.GMAIL,
    title: '550 5.7.25: the sending IP address has no PTR record',
    lede: 'The server that sent your email has an IP address without a name, or with a name that does not lead back to it. Ask the company that gave you the address to set its reverse DNS, which is the PTR record.',
    meta: {
      title: '550 5.7.25: the sending IP has no PTR record',
      description:
        'Gmail refuses a server whose IP address has no matching reverse DNS. Check the PTR record with dig, have your host set it, and look at IPv6 as well.',
    },
  },
  'smtp-421-4-7-28': {
    slug: 'smtp-421-4-7-28',
    label: '421 4.7.28',
    group: DOCS_BOUNCE_GROUPS.GMAIL,
    title: '421 4.7.28: Gmail limits how fast you send',
    lede: 'Gmail has seen more mail from your IP address, your domain or a link in your emails than it takes from you right now. Stop for at least ten minutes, find the cause, then start again with a single connection.',
    meta: {
      title: '421 4.7.28: unusual rate of unsolicited email',
      description:
        'Gmail answers 421 4.7.28 or 4.7.0 when you send too much or have a low reputation. Which limit you hit, how long to wait and how to build up again.',
    },
  },
  'smtp-550-5-7-27': {
    slug: 'smtp-550-5-7-27',
    label: '550 5.7.27',
    group: DOCS_BOUNCE_GROUPS.GMAIL,
    title: '550 5.7.27 and 5.7.30: the Gmail rules for bulk senders',
    lede: 'Gmail counts you as a bulk sender, and one of its requirements was not met: 5.7.27 is SPF, 5.7.30 DKIM, 5.7.40 DMARC and 5.7.29 encryption. Correct that one, then check the others before you send again.',
    meta: {
      title: '550 5.7.27, 5.7.30: Gmail bulk sender rules',
      description:
        'Gmail blocks bulk mail with 550 5.7.27 for SPF, 5.7.30 for DKIM, 5.7.29 for TLS and 5.7.40 for DMARC. What each one asks for and how to check it.',
    },
  },
  'smtp-550-5-7-1-microsoft': {
    slug: 'smtp-550-5-7-1-microsoft',
    label: '550 5.7.1 at Microsoft 365',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: '550 5.7.1: you may not write to this recipient',
    lede: 'At Microsoft 365 this code means that you are not allowed to send to that person, group or folder. You can seldom change that yourself. Reach the recipient another way and ask them to have their administrator let you in.',
    meta: {
      title: '550 5.7.1 at Microsoft 365: not authorized',
      description:
        'Exchange Online returns 550 5.7.1 when a group, a mailbox or a rule takes no mail from you. What you can try, and what the other administrator must change.',
    },
  },
  'smtp-550-5-7-515': {
    slug: 'smtp-550-5-7-515',
    label: '550 5.7.515',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: '550 5.7.515: Outlook.com wants SPF, DKIM and DMARC',
    lede: 'Your domain sends 5,000 emails or more to Outlook.com, Hotmail and Live, and one of SPF, DKIM and DMARC is missing or did not pass. The report says which. Correct that record, then send again.',
    meta: {
      title: '550 5.7.515: required authentication level',
      description:
        'Outlook.com refuses bulk mail with 550 5.7.515 when SPF, DKIM or DMARC does not pass. Read the results in the report and correct the right record.',
    },
  },
  'smtp-550-5-7-509': {
    slug: 'smtp-550-5-7-509',
    label: '550 5.7.509',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: '550 5.7.509: the DMARC policy of the domain refuses it',
    lede: 'The domain in the From address asks the world to refuse mail that fails DMARC, and this email failed it. Have the service that sent it sign with DKIM for that domain.',
    meta: {
      title: '550 5.7.509: DMARC policy of reject',
      description:
        'Microsoft 365 returns 550 5.7.509 when an email fails DMARC and its domain publishes p=reject. How to find the service that fails and pass with DKIM.',
    },
  },
  'smtp-550-5-7-606': {
    slug: 'smtp-550-5-7-606',
    label: '550 5.7.606',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: '550 5.7.606: Microsoft 365 banned your sending IP',
    lede: 'The IP address of your mail server is on the list of blocked senders at Microsoft 365. Stop what put it there, then ask for the removal at sender.office.com, which can take 24 hours or longer.',
    meta: {
      title: '550 5.7.606: access denied, banned sending IP',
      description:
        'Microsoft 365 answers 550 5.7.606 to 5.7.649 when it has blocked your IP address. How to use the delist portal, and what 5.7.511 needs instead of it.',
    },
  },
  'smtp-550-s3140': {
    slug: 'smtp-550-s3140',
    label: '550 5.7.1 (S3150)',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: 'S3150 and S3140: Outlook.com blocks your network',
    lede: 'Outlook.com, Hotmail and Live take no mail from your IP address. Ask Microsoft for the removal with its form for senders, and answer its first reply: that one is automatic and usually says no.',
    meta: {
      title: 'S3150 and S3140: on the Outlook.com block list',
      description:
        'Outlook.com answers S3150 or S3140 when your IP address is on its block list. How to ask for the removal, and what SC-001, OU-001 and RP-001 mean.',
    },
  },
  'smtp-550-5-4-1': {
    slug: 'smtp-550-5-4-1',
    label: '550 5.4.1',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: '550 5.4.1: recipient address rejected, access denied',
    lede: 'Microsoft 365 does not know the address you wrote to and turned your email away at the door. Check the address first. If it is right, only an administrator on the other side can make it known.',
    meta: {
      title: '550 5.4.1: recipient address rejected',
      description:
        'Microsoft 365 answers 550 5.4.1 Access denied for an address it does not know. What to check as the sender, and what the other administrator has to fix.',
    },
  },
  'smtp-550-5-1-10': {
    slug: 'smtp-550-5-1-10',
    label: '550 5.1.10',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: '550 5.1.10: recipient not found',
    lede: 'Microsoft 365 looked for the address in the organization you wrote to and found nobody. Type it again in full instead of picking it from the list Outlook suggests, and send the email once more.',
    meta: {
      title: '550 5.1.10: recipient not found',
      description:
        'Exchange Online returns 550 5.1.10 RecipientNotFound when nobody has the address. How to send again without the stored entry, and what an admin checks.',
    },
  },
  'smtp-550-5-7-350': {
    slug: 'smtp-550-5-7-350',
    label: '550 5.7.350',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: '550 5.7.350: another server refused your email',
    lede: 'Your Microsoft 365 passed the email on, and the mail server of the recipient refused it. This code is only the wrapper. The real reason stands in the same report, after the arrow, so look that one up.',
    meta: {
      title: '550 5.7.350: remote server detected spam',
      description:
        '550 5.7.350 and 5.0.350 only wrap what another mail server told Microsoft 365. Where the real error stands in the report, and what to do about it.',
    },
  },
  'smtp-550-5-7-708': {
    slug: 'smtp-550-5-7-708',
    label: '550 5.7.708',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: '550 5.7.708: Microsoft 365 does not let you send yet',
    lede: 'Your Microsoft 365 sends from an IP address that has no good name yet, which Microsoft expects for a trial. It usually ends a few days after you buy a subscription. With 5.7.705 or 5.1.8 you were stopped for sending spam.',
    meta: {
      title: '550 5.7.708: traffic not accepted from this IP',
      description:
        'Microsoft 365 returns 550 5.7.708 to trials and new subscriptions. What 5.7.705, 5.7.750 and 5.1.8 mean instead, and how each of them is lifted.',
    },
  },
  'smtp-530-5-7-57': {
    slug: 'smtp-530-5-7-57',
    label: '530 5.7.57',
    group: DOCS_BOUNCE_GROUPS.MICROSOFT,
    title: '530 5.7.57: the client was not authenticated',
    lede: 'A printer, a scanner or an app tried to send through smtp.office365.com without signing in. Give it a mailbox to sign in with, port 587 and STARTTLS, and allow Authenticated SMTP for that mailbox.',
    meta: {
      title: '530 5.7.57: client not authenticated to send',
      description:
        'A printer or an app gets 530 5.7.57 from smtp.office365.com when it sends without signing in. The settings it needs, and two ways without a sign-in.',
    },
  },
  'smtp-421-4-7-0-tss04': {
    slug: 'smtp-421-4-7-0-tss04',
    label: '421 4.7.0 [TSS04]',
    group: DOCS_BOUNCE_GROUPS.YAHOO,
    title: '421 4.7.0 [TSS04]: Yahoo is holding your mail back',
    lede: 'Yahoo and AOL see an unusual amount of mail from your IP address, or their users mark your mail as spam. Your server tries again by itself. Send less, and only to people who still read you.',
    meta: {
      title: '421 4.7.0 [TSS04]: Yahoo defers your mail',
      description:
        'Yahoo and AOL answer 421 4.7.0 [TSS04] for unusual volume or spam complaints. How long to wait, what to change, and when to write to the sender support.',
    },
  },
  'smtp-554-5-7-9': {
    slug: 'smtp-554-5-7-9',
    label: '554 5.7.9',
    group: DOCS_BOUNCE_GROUPS.YAHOO,
    title: '554 5.7.9: Yahoo did not accept it for policy reasons',
    lede: 'Yahoo or AOL refused the email because it failed DMARC for the domain in its From address. That happens when a service sends for you without your DKIM signature, and when somebody forwards your email to Yahoo.',
    meta: {
      title: '554 5.7.9: not accepted for policy reasons',
      description:
        'Yahoo and AOL answer 554 5.7.9 when an email fails the DMARC policy of its own domain. Why forwarded mail fails, and how a DKIM signature helps.',
    },
  },
  'smtp-550-5-1-1': {
    slug: 'smtp-550-5-1-1',
    label: '550 5.1.1',
    group: DOCS_BOUNCE_GROUPS.ANY,
    title: '550 5.1.1: the address does not exist',
    lede: 'Nobody has this address at that domain. Check it for a typo, ask the person for the right one, and take the old one off your list, because sending again changes nothing.',
    meta: {
      title: '550 5.1.1: the email account does not exist',
      description:
        '550 5.1.1 means that the mailbox you wrote to does not exist. How to tell a typo from a closed account, and what 5.1.2, 5.1.3, 5.2.1 and nullMX add.',
    },
  },
  'smtp-552-5-2-2': {
    slug: 'smtp-552-5-2-2',
    label: '552 5.2.2',
    group: DOCS_BOUNCE_GROUPS.ANY,
    title: '552 5.2.2 and 452 4.2.2: the mailbox is full',
    lede: 'The person you wrote to has no storage left, so nothing more can be delivered to them. They have to delete something. Tell them by phone or in a chat, because your emails do not reach them.',
    meta: {
      title: '552 5.2.2 and 452 4.2.2: the mailbox is full',
      description:
        '552 5.2.2 and 452 4.2.2 mean that the mailbox of the recipient is out of storage. What you can do, and how the owner makes room at Gmail or Outlook.',
    },
  },
  'smtp-451-4-7-1': {
    slug: 'smtp-451-4-7-1',
    label: '451 4.7.1',
    group: DOCS_BOUNCE_GROUPS.ANY,
    title: '451 4.7.1: greylisted, please try again later',
    lede: 'The other server does not know yours yet and turns the first try away on purpose. You have nothing to do. Your mail server tries again by itself, and that second try is what the other side is waiting for.',
    meta: {
      title: '451 4.7.1: greylisted, try again later',
      description:
        '451 4.7.1 Greylisted is a delay on purpose, not a refusal. How long it takes, why a mail program shows it, and what 451 4.7.500 at Microsoft 365 means.',
    },
  },
  'smtp-554-5-7-1-blocked': {
    slug: 'smtp-554-5-7-1-blocked',
    label: '554 5.7.1 blocked using',
    group: DOCS_BOUNCE_GROUPS.ANY,
    title: '554 5.7.1: your server is on a block list',
    lede: 'The receiving server asked a block list about your IP address and was told to refuse it. The text names the list. Look your address up there, remove the cause, then ask that list for the removal.',
    meta: {
      title: '554 5.7.1: blocked using zen.spamhaus.org',
      description:
        'Client host blocked using zen.spamhaus.org means that your IP address is on a block list. Which list it is, what usually causes it and how to get off.',
    },
  },
  'smtp-554-5-7-1-relay': {
    slug: 'smtp-554-5-7-1-relay',
    label: '554 5.7.1 relay access denied',
    group: DOCS_BOUNCE_GROUPS.ANY,
    title: '554 5.7.1: relay access denied',
    lede: 'A mail server was asked to pass an email on to a domain that is not its own, by somebody it does not know. If you are the sender, sign in to your outgoing server. If others get this when they write to you, your MX record leads to the wrong server.',
    meta: {
      title: '554 5.7.1: relay access denied',
      description:
        '554 5.7.1 Relay access denied means that the server knows neither you nor the domain. How to fix the sign-in, the MX record, Postfix or a connector.',
    },
  },
  'smtp-535-5-7-8': {
    slug: 'smtp-535-5-7-8',
    label: '535 5.7.8',
    group: DOCS_BOUNCE_GROUPS.ANY,
    title: '535 5.7.8: the mail server refused your sign-in',
    lede: 'The user name or the password was not accepted, so no email was sent at all. At Google, use an app password or OAuth. At Microsoft 365, an administrator has to allow SMTP sign-in for the mailbox.',
    meta: {
      title: '535 5.7.8: username and password not accepted',
      description:
        '535 5.7.8 means that your app could not sign in to the mail server. App passwords at Google, Authenticated SMTP at Microsoft 365, and 534 and 454.',
    },
  },
  'smtp-552-5-3-4': {
    slug: 'smtp-552-5-3-4',
    label: '552 5.3.4',
    group: DOCS_BOUNCE_GROUPS.ANY,
    title: '552 5.3.4: the message is too large',
    lede: 'Your email is bigger than the other server allows. Put the file online and send the link. A file grows by about a third when it is attached, so 20 MB on your disk can be too much for a limit of 25 MB.',
    meta: {
      title: '552 5.3.4: message size exceeds the limit',
      description:
        '552 5.3.4 means that your email is bigger than the other server allows. The limits of Gmail, Microsoft 365 and others, and why attachments grow by a third.',
    },
  },
  'smtp-554-5-4-14': {
    slug: 'smtp-554-5-4-14',
    label: '554 5.4.14',
    group: DOCS_BOUNCE_GROUPS.ANY,
    title: '554 5.4.14: hop count exceeded, a mail loop',
    lede: 'Two mail servers kept sending the message back to each other until one of them gave up. As the sender you can only report it. An administrator has to find the setting or the forwarding rule that sends it back.',
    meta: {
      title: '554 5.4.14: hop count exceeded, mail loop',
      description:
        '554 5.4.14 and 5.4.6 mean that an email went round in circles. How to find the loop in the Received headers, and which setting or rule to change.',
    },
  },
  'smtp-550-4-4-7': {
    slug: 'smtp-550-4-4-7',
    label: '550 4.4.7',
    group: DOCS_BOUNCE_GROUPS.ANY,
    title: '550 4.4.7: the message expired in the queue',
    lede: 'The mail server of the recipient could not be reached for a whole day, so your email was given up. If only this one domain is affected, the fault is probably on its side. Tell the person another way, then send the email again.',
    meta: {
      title: '550 4.4.7: message expired',
      description:
        '550 4.4.7 comes after a day of trying to reach the other mail server. How to check its MX record yourself, what to tell the recipient, and 4.4.316.',
    },
  },
}
