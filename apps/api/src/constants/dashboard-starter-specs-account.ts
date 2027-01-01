import {
  DASHBOARD_STARTER_AUDIENCES,
  DASHBOARD_STARTER_CATEGORIES,
  DASHBOARD_STARTER_LAYOUTS,
  DASHBOARD_STARTER_PART_KINDS,
  DASHBOARD_STARTER_STYLES,
  DASHBOARD_STARTER_TONES,
  DASHBOARD_STARTER_VARIABLE_KINDS,
} from '#api/constants/dashboard-starter-kit'
import { PRODUCT_NAME } from '#api/constants/product-config'
import type { DashboardStarterSpec } from '#api/types/interfaces/dashboard-starters'

const DASHBOARD_STARTER_INVITE_TEAMMATE_SPEC: DashboardStarterSpec = {
  slug: 'invite-teammate',
  name: 'Team invitation',
  description: 'An invitation that names the inviter and the role being offered.',
  category: DASHBOARD_STARTER_CATEGORIES.ACCOUNT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: '{{inviterName}} invited you to {{workspaceName}}',
  preview: '{{inviterName}} invited you to {{workspaceName}}',
  headline: 'Join {{workspaceName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{inviterName}} ({{inviterEmail}}) invited you to join {{workspaceName}} as {{roleName}}.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Accept invitation', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'expiry',
      text: 'This invitation expires in {{expiryDays}} days. If you were not expecting it, you can ignore this. Nothing is shared with you until you accept.',
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'inviterName',
      label: 'Inviter name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'inviterEmail',
      label: 'Inviter email',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'workspaceName',
      label: 'Workspace name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    { name: 'roleName', label: 'Role', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'actionUrl',
      label: 'Accept link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'expiryDays',
      label: 'Expires in (days)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '7',
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because somebody invited you.',
    },
  ],
}

const DASHBOARD_STARTER_WELCOME_SPEC: DashboardStarterSpec = {
  slug: 'welcome',
  name: 'Welcome',
  description:
    'Greets somebody who just signed up and asks them to confirm their address, with one button.',
  category: DASHBOARD_STARTER_CATEGORIES.ACCOUNT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Welcome to {{productName}}',
  preview: 'Your {{productName}} account is ready',
  brand: '{{productName}}',
  headline: 'Welcome to {{productName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'greeting',
      tone: DASHBOARD_STARTER_TONES.BODY,
      text: 'Hey {{firstName}},',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.BODY,
      text: 'Your account is set up. One step left: confirm this address, and your workspace is ready to use.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Get started', href: '{{getStartedUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'fallback',
      text: 'Or paste this link into your browser: {{getStartedUrl}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'closing',
      tone: DASHBOARD_STARTER_TONES.MUTED,
      text: 'If you did not sign up, you can ignore this message and nothing further happens.',
    },
    { part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF, id: 'signoff', text: 'The {{productName}} team' },
  ],
  footer: 'You are getting this because this address was used to create an account with {{productName}}.',
  variables: [
    {
      name: 'productName',
      label: 'Product name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: PRODUCT_NAME,
    },
    {
      name: 'firstName',
      label: 'First name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'there',
    },
    {
      name: 'getStartedUrl',
      label: 'Get started link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_PASSWORD_RESET_SPEC: DashboardStarterSpec = {
  slug: 'password-reset',
  name: 'Password reset',
  description:
    'A password reset email with one button, the same link to paste, and when the link stops working.',
  category: DASHBOARD_STARTER_CATEGORIES.ACCOUNT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Reset your {{productName}} password',
  preview: 'Reset your {{productName}} password',
  brand: '{{productName}}',
  headline: 'Reset your password',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'greeting',
      tone: DASHBOARD_STARTER_TONES.BODY,
      text: 'Hi {{firstName}},',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.BODY,
      text: 'Use the button below to choose a new password for your {{productName}} account.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Choose a new password', href: '{{resetUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'fallback',
      text: 'Or paste this link into your browser: {{resetUrl}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'expiry',
      tone: DASHBOARD_STARTER_TONES.BODY,
      text: 'This link expires in {{expiryMinutes}} minutes and can be used once. If you did not ask to reset your password, ignore this email and nothing will change.',
    },
  ],
  footer:
    'Sent because a password reset was requested for this address. Nobody at {{productName}} will ever ask you for this link.',
  variables: [
    {
      name: 'productName',
      label: 'Product name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: PRODUCT_NAME,
    },
    {
      name: 'resetUrl',
      label: 'Password reset link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'firstName',
      label: 'Recipient first name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'there',
    },
    {
      name: 'expiryMinutes',
      label: 'Minutes until the link expires',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '60',
    },
  ],
}

const DASHBOARD_STARTER_WELCOME_CARD_SPEC: DashboardStarterSpec = {
  slug: 'welcome-card',
  name: 'Account created',
  description:
    'Says a new account is ready, with one button to open it and the same link to paste.',
  category: DASHBOARD_STARTER_CATEGORIES.ACCOUNT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Welcome to {{productName}}',
  preview: 'Your {{productName}} account is ready',
  headline: 'Welcome, {{firstName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your {{productName}} account is ready. There is nothing left to set up. Open it whenever you like and pick up where the tour left off.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Open {{productName}}', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'fallback',
      text: 'If the button does not work, paste this into your browser: {{actionUrl}}',
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'firstName',
      label: 'First name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'productName',
      label: 'Product name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Button link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because you created an account.',
    },
  ],
}

const DASHBOARD_STARTER_VERIFY_CODE_SPEC: DashboardStarterSpec = {
  slug: 'verify-code',
  name: 'Verification code',
  description: 'A one-time code, set large enough to read off a second screen.',
  category: DASHBOARD_STARTER_CATEGORIES.ACCOUNT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your {{productName}} verification code',
  preview: 'Your {{productName}} verification code',
  headline: 'Confirm your email',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Enter this code to finish signing in to {{productName}}. It expires in {{expiryMinutes}} minutes.',
    },
    { part: DASHBOARD_STARTER_PART_KINDS.CODE, id: 'code', code: '{{code}}' },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'ignore',
      text: 'If you did not ask for this, nothing has happened yet and you can ignore this message, because the code is useless on its own.',
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'productName',
      label: 'Product name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    { name: 'code', label: 'The code', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'expiryMinutes',
      label: 'Expires in (minutes)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '10',
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because somebody asked to sign in.',
    },
  ],
}

const DASHBOARD_STARTER_MAGIC_LINK_SPEC: DashboardStarterSpec = {
  slug: 'magic-link',
  name: 'Magic link',
  description:
    'Signs a person in without a password, with one button, the same link to paste and its expiry.',
  category: DASHBOARD_STARTER_CATEGORIES.ACCOUNT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your sign-in link for {{productName}}',
  preview: 'Your sign-in link for {{productName}}',
  headline: 'Sign in to {{productName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Use the button below to sign in. The link works once and expires in {{expiryMinutes}} minutes.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Sign in', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'fallback',
      text: 'Or paste this into your browser: {{actionUrl}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'ignore',
      text: 'If you did not ask to sign in, you can ignore this. Nobody can use the link but you.',
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'productName',
      label: 'Product name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Sign-in link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'expiryMinutes',
      label: 'Expires in (minutes)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '15',
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because somebody asked to sign in.',
    },
  ],
}

const DASHBOARD_STARTER_RESET_PASSWORD_SPEC: DashboardStarterSpec = {
  slug: 'reset-password',
  name: 'Forgot password',
  description: 'A reset link, and a plain statement that nothing has changed yet.',
  category: DASHBOARD_STARTER_CATEGORIES.ACCOUNT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Reset your {{productName}} password',
  preview: 'Reset your {{productName}} password',
  headline: 'Reset your password',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Someone asked to reset the password for {{email}}. Use the button below to choose a new one. It expires in {{expiryMinutes}} minutes.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Choose a new password', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'fallback',
      text: 'Or paste this into your browser: {{actionUrl}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'ignore',
      text: 'If this was not you, your password has not changed and no action is needed. The link above is the only way to change it, and only you have it.',
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'productName',
      label: 'Product name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'email',
      label: 'Account email',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Reset link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'expiryMinutes',
      label: 'Expires in (minutes)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '60',
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because a password reset was requested.',
    },
  ],
}

const DASHBOARD_STARTER_SECURITY_ALERT_SPEC: DashboardStarterSpec = {
  slug: 'security-alert',
  name: 'New sign-in alert',
  description:
    'Tells a person about a new login to their account, with the time, the device and the place.',
  category: DASHBOARD_STARTER_CATEGORIES.ACCOUNT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'New sign-in to your {{productName}} account',
  preview: 'New sign-in to your {{productName}} account',
  headline: 'New sign-in',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your {{productName}} account was signed in to. If this was you, there is nothing to do.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'sign-in',
      rows: [
        { label: 'When', value: '{{when}}' },
        { label: 'Device', value: '{{device}}' },
        { label: 'Near', value: '{{location}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'secure',
      tone: DASHBOARD_STARTER_TONES.BODY,
      text: 'If it was not you, secure the account now. This link signs out every other session.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Secure my account', href: '{{actionUrl}}' },
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'productName',
      label: 'Product name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    { name: 'when', label: 'When', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    { name: 'device', label: 'Device', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'location',
      label: 'Approximate place',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Unknown',
    },
    {
      name: 'actionUrl',
      label: 'Secure account link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because it affects your account security.',
    },
  ],
}

export const DASHBOARD_STARTER_ACCOUNT_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_INVITE_TEAMMATE_SPEC,
  DASHBOARD_STARTER_WELCOME_SPEC,
  DASHBOARD_STARTER_PASSWORD_RESET_SPEC,
  DASHBOARD_STARTER_WELCOME_CARD_SPEC,
  DASHBOARD_STARTER_VERIFY_CODE_SPEC,
  DASHBOARD_STARTER_MAGIC_LINK_SPEC,
  DASHBOARD_STARTER_RESET_PASSWORD_SPEC,
  DASHBOARD_STARTER_SECURITY_ALERT_SPEC,
]
