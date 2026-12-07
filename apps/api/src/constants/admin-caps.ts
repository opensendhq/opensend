import {
  ADMIN_CODE_THROTTLES,
  ADMIN_CODES_PER_ADDRESS_PER_DAY,
  ADMIN_GUESS_THROTTLES,
  ADMIN_GUESSES_PER_ADDRESS,
  ADMIN_GUESSES_PER_ADDRESS_PER_DAY,
  ADMIN_GUESSES_PER_NETWORK,
} from '#api/constants/admin'
import {
  DASHBOARD_CODE_WINDOW_MS,
  DASHBOARD_CODES_PER_NETWORK,
  DASHBOARD_CODES_PER_WINDOW,
} from '#api/constants/dashboard'
import { DAY_MS } from '#api/constants/generals'
import type { AdminCap } from '#api/types/interfaces/admin'

export const ADMIN_CODE_CAPS: AdminCap[] = [
  {
    kind: ADMIN_CODE_THROTTLES.NETWORK,
    perNetwork: true,
    max: DASHBOARD_CODES_PER_NETWORK,
    windowMs: DASHBOARD_CODE_WINDOW_MS,
  },
  {
    kind: ADMIN_CODE_THROTTLES.EMAIL,
    perNetwork: false,
    max: DASHBOARD_CODES_PER_WINDOW,
    windowMs: DASHBOARD_CODE_WINDOW_MS,
  },
  {
    kind: ADMIN_CODE_THROTTLES.EMAIL_DAY,
    perNetwork: false,
    max: ADMIN_CODES_PER_ADDRESS_PER_DAY,
    windowMs: DAY_MS,
  },
]

export const ADMIN_GUESS_CAPS: AdminCap[] = [
  {
    kind: ADMIN_GUESS_THROTTLES.NETWORK,
    perNetwork: true,
    max: ADMIN_GUESSES_PER_NETWORK,
    windowMs: DASHBOARD_CODE_WINDOW_MS,
  },
  {
    kind: ADMIN_GUESS_THROTTLES.EMAIL,
    perNetwork: false,
    max: ADMIN_GUESSES_PER_ADDRESS,
    windowMs: DASHBOARD_CODE_WINDOW_MS,
  },
  {
    kind: ADMIN_GUESS_THROTTLES.EMAIL_DAY,
    perNetwork: false,
    max: ADMIN_GUESSES_PER_ADDRESS_PER_DAY,
    windowMs: DAY_MS,
  },
]
