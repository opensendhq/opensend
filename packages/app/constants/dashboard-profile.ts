export const DASHBOARD_PROFILE_TITLE: string = 'Profile'

export const DASHBOARD_PROFILE_DESCRIPTION: string = 'Your account and how the app looks.'

export const DASHBOARD_PROFILE_SAVED: string = 'Kept in this browser.'

export const DASHBOARD_PROFILE_THEME_HINT: string = 'Auto follows your system.'

export const DASHBOARD_PROFILE_ANIMATIONS_HINT: string =
  'Movement between pages, in tabs and in charts.'

export const DASHBOARD_PROFILE_ANIMATIONS_SYSTEM_HINT: string =
  'Off because your system asks for reduced motion.'

export const DASHBOARD_PROFILE_KEYSTROKES_HINT: string =
  'The key shown beside an action. Shortcuts keep working when hidden.'

export const DASHBOARD_PROFILE_PASSWORD_TITLE: string = 'Password'

export const DASHBOARD_PROFILE_PASSWORD_NONE: string =
  'This account signs in with an emailed code and has no password.'

export const DASHBOARD_PROFILE_PASSWORD_LABEL: string = 'Change password'

export const DASHBOARD_PROFILE_PASSWORD_HINT: string =
  'Changing it signs you out everywhere else.'

export const DASHBOARD_PROFILE_PASSWORD_CURRENT: string = 'Current password'

export const DASHBOARD_PROFILE_PASSWORD_NEW: string = 'New password'

export const DASHBOARD_PROFILE_PASSWORD_ACTION: string = 'Change password'

export const DASHBOARD_PROFILE_PASSWORD_CHANGED_TITLE: string = 'Password changed'

export const DASHBOARD_PROFILE_PASSWORD_CHANGED_DESCRIPTION: string =
  'Use it the next time you sign in. Your other sessions are signed out.'

export const DASHBOARD_PROFILE_PASSWORD_MISSING: string = 'Enter your current password.'

export const DASHBOARD_PROFILE_PASSWORD_WRONG: string = 'That is not your current password.'

export const DASHBOARD_PROFILE_PASSWORD_WEAK: string =
  'The new password does not meet every rule below.'

export const DASHBOARD_PROFILE_PASSWORD_SAME: string =
  'The new password is the one you have now.'

export const DASHBOARD_PROFILE_PASSWORD_TOO_MANY: string =
  'Too many tries. Wait a few minutes, then try again.'

export const DASHBOARD_PROFILE_PASSWORD_FAILED: string =
  'The password could not be changed. Try again in a moment.'

export const DASHBOARD_PROFILE_PASSWORD_WEAK_CODE: string = 'password_weak'

export const DASHBOARD_PROFILE_PASSWORD_WRONG_CODE: string = 'INVALID_PASSWORD'

export const DASHBOARD_PROFILE_PASSWORD_TOO_MANY_STATUS: number = 429

export const DASHBOARD_PROFILE_ACCOUNT_TITLE: string = 'Account'

export const DASHBOARD_PROFILE_PICTURE_HINT: string =
  'Shown to your teammates. Any image up to 100 MB: you crop it, and a small copy is kept.'

export const DASHBOARD_PROFILE_PICTURE_SAVED_LINE: string = 'Your teammates see it from now on.'

export const DASHBOARD_PROFILE_PICTURE_REMOVED_LINE: string = 'You are shown with a drawn picture again.'

export const DASHBOARD_PROFILE_NAME_LABEL: string = 'Name'

export const DASHBOARD_PROFILE_NAME_HINT: string = 'How your teammates see you.'

export const DASHBOARD_PROFILE_NAME_FIELD: string = 'Your name'

export const DASHBOARD_PROFILE_NAME_SAVE: string = 'Save'

export const DASHBOARD_PROFILE_NAME_SAVED_TITLE: string = 'Name saved'

export const dashboardProfileNameSavedLine = (name: string): string =>
  `You are ${name} in every workspace now.`

export const DASHBOARD_PROFILE_NAME_NOT_SAVED: string = 'Name not saved'

export const DASHBOARD_PROFILE_EMAIL_LABEL: string = 'Email'

export const DASHBOARD_PROFILE_EMAIL_HINT: string = 'The address you sign in with.'

export const DASHBOARD_PROFILE_EMAIL_COPY: string = 'Copy your email'

export const DASHBOARD_PROFILE_EMAIL_CHANGE: string = 'Change'

export const DASHBOARD_PROFILE_EMAIL_FRAME: string = 'Sign-in address'

export const DASHBOARD_PROFILE_EMAIL_TITLE: string = 'Change your sign-in address'

export const DASHBOARD_PROFILE_EMAIL_DESCRIPTION: string =
  'A code goes to the new address. Your account moves there once you enter it.'

export const DASHBOARD_PROFILE_EMAIL_NEW: string = 'New address'

export const DASHBOARD_PROFILE_EMAIL_SECOND_STEP: string = 'Code from your authenticator app'

export const DASHBOARD_PROFILE_EMAIL_SECOND_STEP_HINT: string =
  'Two-factor authentication is on, so this needs a code too. A backup code works as well.'

export const DASHBOARD_PROFILE_EMAIL_SEND: string = 'Send code'

export const DASHBOARD_PROFILE_EMAIL_CODE: string = 'Code from the email'

export const DASHBOARD_PROFILE_EMAIL_CONFIRM: string = 'Change address'

export const DASHBOARD_PROFILE_EMAIL_OTHER: string = 'Use another address'

export const DASHBOARD_PROFILE_EMAIL_CHANGED_TITLE: string = 'Sign-in address changed'

export const DASHBOARD_PROFILE_EMAIL_FAILED: string = 'The address did not change. Try again.'

export const DASHBOARD_PROFILE_EMAIL_MISSING: string = 'Enter the new address.'

export const DASHBOARD_PROFILE_EMAIL_CODE_MISSING: string = 'Enter the six digits from the email.'

export const dashboardProfileEmailSent = (email: string): string =>
  `We sent a code to ${email}. It works for 10 minutes.`

export const dashboardProfileEmailChanged = (email: string): string =>
  `You sign in with ${email} from now on. The old address was told.`

export const DASHBOARD_PROFILE_DANGER_TITLE: string = 'Danger zone'

export const DASHBOARD_PROFILE_DELETE_LABEL: string = 'Delete your account'

export const DASHBOARD_PROFILE_DELETE_HINT: string =
  'Removes your sign-in, and the workspaces on the free plan only you are in.'

export const DASHBOARD_PROFILE_DELETE_ACTION: string = 'Delete account'

export const DASHBOARD_PROFILE_DELETE_TITLE: string = 'Delete your account?'

export const DASHBOARD_PROFILE_DELETE_DESCRIPTION: string =
  'Your sign-in, your visits and your chats are removed, with every workspace on the free plan that only you are in. You leave every other workspace. This cannot be undone.'

export const DASHBOARD_PROFILE_DELETE_DONE_TITLE: string = 'Account deleted'

export const DASHBOARD_PROFILE_DELETE_DONE_LINE: string =
  'Signing in with the same address again starts a new, empty account.'

export const DASHBOARD_PROFILE_DELETE_FAILED: string = 'Account not deleted'

export const DASHBOARD_PROFILE_DELETE_SECOND_STEP_MISSING: string =
  'Enter a code from your authenticator app, or a backup code.'
