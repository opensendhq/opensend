import { BOUNCE_RECEIVERS } from '@/constants/bounce-codes'
import type {
  BounceAnswerKinds,
  BounceHost,
  BounceScores,
  BounceSign,
  BounceWeights,
} from '@/types/interfaces/bounce-decoder'

export const BOUNCE_ANSWER_KINDS: BounceAnswerKinds = {
  KNOWN: 'known',
  CHOICES: 'choices',
  WORDS: 'words',
  GENERAL: 'general',
  EVENT: 'event',
  NONE: 'none',
}

export const BOUNCE_WEIGHTS: BounceWeights = {
  PAIR_NAMED: 8,
  PAIR: 7,
  REPLY_NAMED: 6,
  PAIR_VAGUE: 5,
  ENHANCED_NAMED: 4,
  REPLY_FIRST: 3,
  ENHANCED: 2,
  REPLY: 1,
}

export const BOUNCE_SCORES: BounceScores = {
  SAME_CODE: 400,
  SAME_DETAIL: 300,
  SAME_REPLY: 50,
  SAME_SHAPE: 20,
  SAME_RECEIVER: 200,
  ANY_RECEIVER: 5,
  OTHER_RECEIVER: -300,
}

export const BOUNCE_MOST_CHARACTERS: number = 500_000

export const BOUNCE_SHORT_TEXT: number = 400

export const BOUNCE_LONG_WORDS: number = 48

export const BOUNCE_OWN_WORDS: number = 28

export const BOUNCE_OWN_SHARE: number = 0.6

export const BOUNCE_OWN_MARK: RegExp = /[\d_;@/[\]()-]|google|resolver/i

export const BOUNCE_WORD_CHARACTER: RegExp = /[a-z\d]/i

export const BOUNCE_LOOK_BACK: number = 60

export const BOUNCE_LOOK_AHEAD: number = 1600

export const BOUNCE_WORDS_MOST: number = 320

export const BOUNCE_SHOWN_MOST: number = 600

export const BOUNCE_SENTENCE_LETTERS: number = 6

export const BOUNCE_MOST_FINDS: number = 12

export const BOUNCE_OWN_DETAIL: number = 100

export const BOUNCE_ACCEPTED_CLASS: string = '2'

export const BOUNCE_FINAL_CLASS: string = '5'

export const BOUNCE_UNDEFINED_ENDING: string = '.0.0'

export const BOUNCE_VAGUE_ENDING: string = '.0'

export const BOUNCE_NO_SUBJECT: string = '0'

export const BOUNCE_ELLIPSIS: string = '...'

export const BOUNCE_MASK: string = '***'

export const BOUNCE_HEADERS_START: string = 'original message headers'

export const BOUNCE_REPLY_CODES: ReadonlySet<string> = new Set([
  '421',
  '432',
  '450',
  '451',
  '452',
  '454',
  '455',
  '500',
  '501',
  '502',
  '503',
  '504',
  '521',
  '530',
  '534',
  '535',
  '538',
  '550',
  '551',
  '552',
  '553',
  '554',
  '555',
  '556',
])

export const BOUNCE_SIGN_IN_REPLIES: ReadonlySet<string> = new Set([
  '432',
  '454',
  '530',
  '534',
  '535',
  '538',
])

export const BOUNCE_WRAPPERS: ReadonlySet<string> = new Set(['5.0.350', '5.7.350'])

export const BOUNCE_EXPIRED_DETAIL: string = '4.7'

export const BOUNCE_VAGUE_DETAILS: ReadonlySet<string> = new Set(['7.0', '7.1'])

export const BOUNCE_SIGN_IN_DETAILS: ReadonlySet<string> = new Set(['7.8', '7.9', '7.11', '7.12'])

export const BOUNCE_ZERO_WIDTH: RegExp = /[\u200b-\u200f\u2060\ufeff\u00ad]/g

export const BOUNCE_ODD_SPACES: RegExp = /[\u00a0\u2000-\u200a\u202f\u3000\t]/g

export const BOUNCE_CURLY_SINGLE: RegExp = /[\u2018\u2019\u201b\u2032]/g

export const BOUNCE_CURLY_DOUBLE: RegExp = /[\u201c\u201d\u201f]/g

export const BOUNCE_LONG_HYPHENS: RegExp = /[\u2010-\u2015]/g

export const BOUNCE_LINE_ENDS: RegExp = /\r\n?/g

export const BOUNCE_WRITTEN_LINE_ENDS: RegExp = /(?:\\r)?\\n/g

export const BOUNCE_SOFT_BREAKS: RegExp = /=\n/g

export const BOUNCE_QUOTE_MARKS: RegExp = /^(?:> ?){1,2}(?!>)/gm

export const BOUNCE_MARKUP: RegExp = /<\/(?:p|div|td|tr|pre|body|html|a|span|font|table)>|<br ?\/?>/i

export const BOUNCE_LINE_TAGS: RegExp =
  /<(?:br|\/p|\/div|\/tr|\/li|\/h[1-6]|\/pre|\/table)\b[^<>@]{0,2000}>/gi

export const BOUNCE_TAGS: RegExp =
  /<\/?(?:a|b|i|u|p|td|tr|th|table|tbody|thead|body|html|head|div|span|font|center|pre|tt|code|h[1-6]|img|hr|ul|ol|li|strong|em|meta|link|title|blockquote)\b[^<>@]{0,2000}>/gi

export const BOUNCE_ENTITY: RegExp = /&(?:lt|gt|quot|nbsp|amp|#39|#x27|#34);/gi

export const BOUNCE_ENTITIES: Record<string, string> = {
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&nbsp;': ' ',
  '&amp;': '&',
  '&#39;': "'",
  '&#x27;': "'",
  '&#34;': '"',
}

export const BOUNCE_QUOTED_PRINTABLE: RegExp = /quoted-printable/i

export const BOUNCE_QUOTED_CHARACTER: RegExp = /=([2-7][\dA-F])/g

export const BOUNCE_QUOTED_SINGLE: RegExp = /=E2=80=9[89]/gi

export const BOUNCE_QUOTED_DOUBLE: RegExp = /=E2=80=9[CD]/gi

export const BOUNCE_QUOTED_SPACE: RegExp = /=C2=A0/gi

export const BOUNCE_HEX: number = 16

export const BOUNCE_OTHER_HEADERS: RegExp =
  /^(?:x-(?!failed|postfix|actual|display|supplementary)[\w-]{1,80}|received(?:-spf)?|authentication-results|arc-[\w-]{1,40}|(?:dkim|domainkey)-signature|return-path|list-[\w-]{1,30}|user-agent|references|message-id): ?.*(?:\n[ ].*)*/gim

export const BOUNCE_EVENT_SUBJECT: RegExp =
  /"subject": ?"(?:[^"\\]|\\.){0,1000}",?|\bsubject: ?'(?:[^'\\\n]|\\.){0,1000}',?/gi

export const BOUNCE_ANSWER_MARK: RegExp = /^<<< ?/

export const BOUNCE_OPEN_LINE: RegExp = /^(?:<<< ?)?[ ]{0,8}[45]\d\d-/

export const BOUNCE_BLANKS: RegExp = /\s+/g

export const BOUNCE_SHORT_NOT: RegExp = /n't\b/g

export const BOUNCE_PAIR: RegExp =
  /([2-5]\d\d)(?:[\s:;,#-]{1,4}|, b['"])([245]\.[0-7]\.\d{1,3})/g

export const BOUNCE_ENHANCED: RegExp = /[45]\.[0-7]\.\d{1,3}/g

export const BOUNCE_REPLY: RegExp = /[2-5]\d\d/g

export const BOUNCE_JOINED_BEFORE: RegExp = /[\w.@/]$/

export const BOUNCE_HYPHEN_BEFORE: RegExp = /-$/

export const BOUNCE_JOINED_AFTER: RegExp = /^(?:\d|\.\d)/

export const BOUNCE_REPLY_AFTER: RegExp = /^(?:[ \n,;:)('"]|-(?!\d)|$)/

export const BOUNCE_UNIT_AFTER: RegExp =
  /^\s?(?:%|kb|mb|gb|kib|mib|gib|ms|sec|seconds|minutes|hours|days|bytes|px|characters|emails|messages|recipients|people|users)\b/i

export const BOUNCE_SERVER_BEFORE: RegExp = /(?:smtp;|said:|says:|<<<|from remote:|reply=)\s{0,4}$/i

export const BOUNCE_NAMED_BEFORE: RegExp =
  /(?:said|says|returned|responded|responded with|answered|was|is|error|problem|code|info|status|reason|remote|reply|stat|smtp|esmtp|lmtp|failed|failed with|rejected|data|detail|<<<|>|dsn|\])[\s:;='"(#<*]{0,12}$/i

export const BOUNCE_LINE_BEFORE: RegExp = /(?:(?:^|\n)[ ]{0,8}(?:-{1,3} )?['"<#]{0,2}|[([]#?)$/

export const BOUNCE_TALKS: RegExp = /deliver|smtp|mailer-daemon|postmaster|reject|returned|bounce/i

export const BOUNCE_LINE_PREFIX: RegExp = /[245]\d\d-[245]\.[0-7]\.\d{1,3}(?:[ \n]|$)/g

export const BOUNCE_CODE_PREFIX: RegExp = /[245]\d\d[ -][245]\.[0-7]\.\d{1,3}[ \n]/g

export const BOUNCE_BARE_PREFIX: RegExp = /\n[ ]{0,8}[245]\d\d-/g

export const BOUNCE_COPY_MARKS: RegExp =
  /original message headers|below this line is a copy of the message|below is a copy of the original message|this is a copy of (?:the|your) message|-{2,8} ?original message|original message follows|message headers? follow|header of the original message|unsent message follows|content-type: ?message\/rfc822|content-type: ?text\/rfc822-headers/i

export const BOUNCE_WORDS_END: RegExp =
  /\n[ ]{0,8}\n|\(in reply to|\(expanded from|\n[a-z][a-z-]{2,40} ?: |\n--|\n(?:<<<|>>>)|\n[ ]{0,4}<?[^\s@<>]{1,64}@[^\s@<>]{1,253}>?:?\n|'(?:[,)\n]|$)|"(?:[,}\n]|$)|> ?#smtp#|, (?:stat|status|relay|dsn)=|\bstat=|\n(?:original message headers|dsn generated by|remote server)|\[[a-z0-9]{6,40}\.[a-z0-9.-]{4,80}\.outlook\.com|\bi'm not going to try again|\bgiving up on |\bremote system: ?dns|\n[ ]{1,12}at [a-z_$][\w$.<>]{2,80} \(|\bsmtp code: |\badditional smtp info: |\nmessage rejected by:/i

export const BOUNCE_WORDS_START: RegExp =
  /^(?:[\s#:;(-]{0,6}(?:[245]\d\d[\s:#-]{0,4})?(?:[245]\.[0-7]\.\d{1,3}(?!\d))?[\s:#;)-]{0,6})/

export const BOUNCE_WORDS_AFTER: RegExp[] = [
  /diagnostic-code: ?[a-z\d-]{1,40}; ?/i,
  /\bdetail: ?(?!["'\s]|null\b|undefined\b)/i,
  /\bdetail["']?: ?["']/i,
  /\b(?:message|diagnosticcode)["']?: ?["']/i,
  /(?:the response (?:was|from the remote server was)|the error that the other server returned was|technical details of (?:permanent|temporary) failure):\s{1,8}/i,
  /<[^\s<>]{3,320}>:\s{1,8}/i,
]

export const BOUNCE_CODE_IN_BRACKETS: RegExp = /[([]#?$/

export const BOUNCE_BRACKET_CLOSES: RegExp = /^(?: ?- ?[^()[\]\n]{0,40})?[)\]]/

export const BOUNCE_PARAGRAPH: RegExp =
  /\n[ ]{0,8}\n|:[ ]{0,4}\n|-{3,80}[ ]{0,4}\n|\n(?:<<<|>>>)|\b(?:said|says): /g

export const BOUNCE_ARROW_BEFORE: RegExp = /->\s{0,4}$/

export const BOUNCE_INNER: RegExp = /->\s{0,4}(?=[245]\d\d)/

export const BOUNCE_FRAGMENT_EDGE: RegExp = /^[([]|[)\]]$/g

export const BOUNCE_LETTERS: RegExp = /[a-z]/gi

export const BOUNCE_TRAILING_DOTS: RegExp = /\.+$/

export const BOUNCE_EDGE_MARKS: RegExp = /^[\s'"(,;:.-]+|[\s'"(,;:-]+$/g

export const BOUNCE_LAST_WORD: RegExp = /\s+\S{0,40}$/

export const BOUNCE_ADDRESS: RegExp =
  /([^\s<>"'(),:;@[\]=]{1,64})@([a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?)/gi

export const BOUNCE_RECIPIENTS: RegExp =
  /(?:final-recipient: ?rfc822; ?|original-recipient: ?rfc822; ?|recipient address:\s{1,8}|(?:wasn't delivered to|couldn't be delivered to|\bmessage to|was not delivered to:)\s{1,8}|recipients or groups:\s{1,8}|recipient (?:failed permanently|has been delayed):\s{1,12}|recipients failed\.\s{1,12}|address\(es\) failed:\s{1,12}|generating server: ?[a-z0-9.-]{2,252}\s{1,8}|"(?:to|recipient|emailaddress)": ?(?:\[\s{0,12})?|\bto: ?\[\s{0,12}|rcpt to: ?|(?:\*\*|==) |\bto=|\brecipient=)[<"'(]{0,2}([^\s<>"'(),:;@[\]=]{1,64}@[a-z0-9.-]{1,253})|<([^\s<>"'(),:;@[\]=]{1,64}@[a-z0-9.-]{1,253})>(?::|\.\.\.| \(expanded from)/gi

export const BOUNCE_MOST_RECIPIENTS: number = 200

export const BOUNCE_ANY_RECIPIENT: RegExp = /<([^\s<>"'(),:;@[\]=]{1,64}@[a-z0-9.-]{1,253})>/i

export const BOUNCE_SERVERS: RegExp[] = [
  /remote-mta: ?(?:dns|smtp); ?\(?([a-z0-9][a-z0-9.-]{2,252})/i,
  /\bhost ([a-z0-9][a-z0-9.-]{2,252})\s?\[[^\]\s]{2,60}\]/i,
  /\bserver ([a-z0-9][a-z0-9.-]{2,252})\s?\[[^\]\s]{2,60}\]/i,
  /\brelay=([a-z0-9][a-z0-9.-]{2,252})/i,
  /\bH=([a-z0-9][a-z0-9.-]{2,252})/,
  /while talking to ([a-z0-9][a-z0-9.-]{2,252})/i,
  /for the recipient domain [^\s]{1,253} by ([a-z0-9][a-z0-9.-]{2,252})/i,
  /remote server:\s{0,8}([a-z0-9][a-z0-9.-]{2,252})/i,
  /receiving server:\s{0,8}([a-z0-9][a-z0-9.-]{2,252})/i,
  /message rejected by:\s{0,8}([a-z0-9][a-z0-9.-]{2,252})/i,
  /^([a-z0-9][a-z0-9.-]{2,252}) said:/im,
]

export const BOUNCE_GENERATING: RegExp = /generating server:\s{0,8}([a-z0-9][a-z0-9.-]{2,252})/i

export const BOUNCE_GENERATING_LINES: number = 8

export const BOUNCE_LISTED_SERVER: RegExp = /^([a-z0-9][a-z0-9.-]{2,252})(?: [#(<].{0,400})?$/i

export const BOUNCE_HOST_NAME: RegExp =
  /^(?:[a-z0-9_][a-z0-9_-]{0,62}\.){1,10}[a-z][a-z0-9-]{1,62}$/i

export const BOUNCE_HOSTS: BounceHost[] = [
  { ends: 'google.com', receiver: BOUNCE_RECEIVERS.GMAIL },
  { ends: 'googlemail.com', receiver: BOUNCE_RECEIVERS.GMAIL },
  { ends: 'olc.protection.outlook.com', receiver: BOUNCE_RECEIVERS.OUTLOOK },
  { ends: 'smtp-mail.outlook.com', receiver: BOUNCE_RECEIVERS.OUTLOOK },
  { ends: 'hotmail.com', receiver: BOUNCE_RECEIVERS.OUTLOOK },
  { ends: 'outlook.com', receiver: BOUNCE_RECEIVERS.MICROSOFT },
  { ends: 'office365.com', receiver: BOUNCE_RECEIVERS.MICROSOFT },
  { ends: 'mx.microsoft', receiver: BOUNCE_RECEIVERS.MICROSOFT },
  { ends: 'prod.exchangelabs.com', receiver: BOUNCE_RECEIVERS.MICROSOFT },
  { ends: 'yahoodns.net', receiver: BOUNCE_RECEIVERS.YAHOO },
  { ends: 'yahoo.com', receiver: BOUNCE_RECEIVERS.YAHOO },
  { ends: 'aol.com', receiver: BOUNCE_RECEIVERS.YAHOO },
  { ends: 'icloud.com', receiver: BOUNCE_RECEIVERS.APPLE },
  { ends: 'comcast.net', receiver: BOUNCE_RECEIVERS.XFINITY },
  { ends: 'gmx.net', receiver: BOUNCE_RECEIVERS.GMX },
  { ends: 'web.de', receiver: BOUNCE_RECEIVERS.GMX },
  { ends: '1and1.com', receiver: BOUNCE_RECEIVERS.IONOS },
  { ends: 't-online.de', receiver: BOUNCE_RECEIVERS.T_ONLINE },
  { ends: 'amazonaws.com', receiver: BOUNCE_RECEIVERS.AMAZON },
]

export const BOUNCE_SIGNS: BounceSign[] = [
  { text: 'gsmtp', receiver: BOUNCE_RECEIVERS.GMAIL },
  { text: 'support.google.com/mail/?p=', receiver: BOUNCE_RECEIVERS.GMAIL },
  { text: '.olc.protection.outlook.com', receiver: BOUNCE_RECEIVERS.OUTLOOK },
  { text: 'mail.live.com/mail/troubleshooting', receiver: BOUNCE_RECEIVERS.OUTLOOK },
  { text: '.prod.protection.outlook.com', receiver: BOUNCE_RECEIVERS.MICROSOFT },
  { text: '.prod.outlook.com', receiver: BOUNCE_RECEIVERS.MICROSOFT },
  { text: 'postmaster.comcast.net', receiver: BOUNCE_RECEIVERS.XFINITY },
  { text: 'postmaster.gmx', receiver: BOUNCE_RECEIVERS.GMX },
  { text: 'postmaster.web.de', receiver: BOUNCE_RECEIVERS.GMX },
  { text: 'postmaster.yahooinc.com', receiver: BOUNCE_RECEIVERS.YAHOO },
  { text: 'senders.yahooinc.com', receiver: BOUNCE_RECEIVERS.YAHOO },
  { text: 'postmaster.verizonmedia.com', receiver: BOUNCE_RECEIVERS.YAHOO },
  { text: 'help.yahoo.com/kb/postmaster', receiver: BOUNCE_RECEIVERS.YAHOO },
]

export const BOUNCE_DELAYED: RegExp =
  /action: ?delayed|will be retried|will retry for|has been delayed|is delayed for more than|still undelivered|keep trying|warning message only|status=deferred/i

export const BOUNCE_GAVE_UP: RegExp =
  /action: ?failed|permanent (?:error|failure|fatal)|failed permanently|(?:given|giving) up|could not be delivered|couldn't be delivered|could not\s+be delivered|wasn't delivered|has failed|not delivered|undeliverable|there was a problem delivering|not going to try again|message expired|retry time(?:out)? exceeded|too long in queue|status=(?:bounced|expired)|stat=(?:service unavailable|user unknown)/i
