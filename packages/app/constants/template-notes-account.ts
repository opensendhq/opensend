import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_ACCOUNT: TemplateNotesBook = {
  'invite-teammate': {
    when: 'When somebody in a workspace adds a colleague by email address. The person who gets it may never have heard of your product, so it opens with the inviter and not with you.',
    points: [
      'The name and the address of the inviter, so the reader can ask them whether it is real.',
      'The workspace and the role on offer, such as admin or viewer.',
      'How many days the invitation lasts, and that nothing is shared before it is accepted.',
    ],
    subjects: [
      '{{inviterName}} invited you to {{workspaceName}}',
      'Join {{workspaceName}} as {{roleName}}',
      'Your invitation from {{inviterName}}',
    ],
    leaveOut:
      'A tour of the features. The reader has one thing to decide, whether to accept, and a tour hides the button that answers it.',
  },
  welcome: {
    when: 'The moment somebody signs up and still has to confirm their address. When there is nothing left to confirm, <welcomeCard>Account created</welcomeCard> is the better fit.',
    points: [
      'One button that confirms the address and opens the workspace.',
      'The same link written out, for a reader whose button does nothing.',
      'A line for a person whose address was typed by mistake: ignore this, and nothing happens.',
    ],
    subjects: [
      'Welcome to {{productName}}',
      'Confirm your address to start with {{productName}}',
      'One step left to open your {{productName}} account',
    ],
    leaveOut:
      'Tips, videos and links to your social accounts. They can wait for the next email, because none of them is of use until the address is confirmed.',
  },
  'password-reset': {
    when: 'Right after a person asks for a new password on your sign-in page. It greets them by name, so it suits a product that knows who its users are. <resetPassword>Forgot password</resetPassword> names the address of the account instead.',
    points: [
      'A button for choosing the new password, with its link printed underneath.',
      'How long the link works, and that it works once.',
      'The promise that nobody on your side will ever ask for it.',
    ],
    subjects: [
      'Reset your {{productName}} password',
      'Choose a new password for {{productName}}',
      'Your password link, good for {{expiryMinutes}} minutes',
    ],
    leaveOut:
      'A password, old or new. Mail stays in a mailbox for years, and whoever gets into it later can read what you wrote there.',
  },
  'welcome-card': {
    when: 'When an account is ready and nothing is left to do, for example after a sign-up with Google or when an administrator made the account. <welcome>Welcome</welcome> is for a new user who still has to confirm the address.',
    points: [
      'The name of the reader and of the product, as a reminder of what they joined.',
      'One button, which opens the account where the tour stopped.',
      'A footer that says why it came, which matters when somebody else made the account.',
    ],
    subjects: [
      'Your {{productName}} account is ready',
      '{{firstName}}, you can sign in to {{productName}} now',
      'Your new account at {{productName}}',
    ],
    leaveOut:
      'A request to confirm the address. A step that is not needed makes people wonder whether the account really works.',
  },
  'verify-code': {
    when: 'When somebody has to prove that an address is theirs, at a sign-in without a password or at the end of a sign-up. A code suits people who read mail on a phone and sign in on a computer. On a single screen, <magicLink>Magic link</magicLink> saves them the typing.',
    points: [
      'The code on a line of its own, large enough to read from another screen.',
      'How many minutes it is good for.',
      'What a reader who never asked for it should do, which is nothing.',
    ],
    subjects: [
      'Your {{productName}} verification code',
      '{{code}} is your {{productName}} code',
      'Finish signing in to {{productName}}',
    ],
    leaveOut:
      'Links and buttons. People who are used to typing a code will find it odd when a forged copy asks them to click.',
  },
  'magic-link': {
    when: 'When somebody enters an address on a sign-in page that has no password. It fits a product that people open on the device where they read their mail. If they often change screens, take <verifyCode>Verification code</verifyCode>.',
    points: [
      'One link, as a button and written out below it.',
      'How long the link lives, and that it works a single time.',
      'What to do when you did not ask to sign in: leave it alone.',
    ],
    subjects: [
      'Your sign-in link for {{productName}}',
      'Sign in to {{productName}}',
      'Use this link within {{expiryMinutes}} minutes',
    ],
    leaveOut:
      'News, offers and any second link. The reader is waiting on the sign-in page, and every other link is one they can click by mistake.',
  },
  'reset-password': {
    when: 'After a click on "Forgot password?" when an address is all you know of the person. It names that address, which helps people who have several accounts. <passwordReset>Password reset</passwordReset> greets the reader by name.',
    points: [
      'Which account it is about, by its address.',
      'A link for choosing a new password, and when it stops working.',
      'That the password has not changed yet, for the reader who never asked.',
    ],
    subjects: [
      'Reset the password for {{email}}',
      'Somebody asked to reset your {{productName}} password',
      'Your {{productName}} password has not changed yet',
    ],
    leaveOut:
      'Words that frighten, such as "your account is at risk". Forgetting a password is an everyday thing, and alarm sends people to your support.',
  },
  'security-alert': {
    when: 'When an account is opened from a device or a place that it has not seen before. It goes to the owner of the account, who is quite possibly the person who just signed in.',
    points: [
      'When it happened, on which device and near which place.',
      'What to do if it was you, which is nothing, before what to do if it was not.',
      'One button that signs out every other session.',
    ],
    subjects: [
      'New sign-in to your {{productName}} account',
      'Was this you? {{device}}, {{when}}',
      'Your {{productName}} account was opened near {{location}}',
    ],
    leaveOut:
      'An exact street or a map. A place worked out from a network address is a guess, and a wrong one makes an honest sign-in look like a break-in.',
  },
}
