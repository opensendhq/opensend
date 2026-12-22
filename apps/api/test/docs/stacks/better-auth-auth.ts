import { OpenSend } from '@open-send/sdk'
import { betterAuth } from 'better-auth'
import { database } from './database.js'

const opensend = new OpenSend()

const mail = (to: string, subject: string, text: string): void => {
  opensend.emails
    .send({ from: 'Acme <hello@mail.example.com>', to, subject, text })
    .catch((error) => console.error(error))
}

export const auth = betterAuth({
  database,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) =>
      mail(user.email, 'Choose a new password', `Open this link to choose a new password: ${url}`),
  },
  emailVerification: {
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) =>
      mail(user.email, 'Confirm your address', `Open this link to confirm your address: ${url}`),
  },
})
