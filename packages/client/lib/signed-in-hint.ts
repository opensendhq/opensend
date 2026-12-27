import {
  DASHBOARD_SIGNED_IN_COOKIE,
  DASHBOARD_SIGNED_IN_VALUE,
} from '@repo/api/constants/dashboard-auth'
import { DASHBOARD_SIGNED_IN_HINT_SECONDS } from '#client/constants/dashboard'

export const rememberSignedInHint = (): void => {
  document.cookie = `${DASHBOARD_SIGNED_IN_COOKIE}=${DASHBOARD_SIGNED_IN_VALUE}; Path=/; Max-Age=${DASHBOARD_SIGNED_IN_HINT_SECONDS}; SameSite=Lax`
}

export const forgetSignedInHint = (): void => {
  const labels = window.location.hostname.split('.')
  const scopes = ['', ...labels.map((_, index) => `; Domain=${labels.slice(index).join('.')}`)]
  for (const scope of scopes) {
    document.cookie = `${DASHBOARD_SIGNED_IN_COOKIE}=; Path=/; Max-Age=0${scope}`
  }
}
