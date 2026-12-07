import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_SETUP_CODE_PARAM } from '@repo/api/constants/dashboard-host'
import {
  instanceHasUser,
  instanceOwner,
  instanceSetupCode,
  makeInstanceOwner,
  resetInstanceTwoFactor,
  setInstancePassword,
} from '@repo/api/lib/dashboard/instance'
import {
  SERVER_OWNER_BY_COMMAND,
  SERVER_OWNER_HANDED,
  SERVER_OWNER_MADE,
  SERVER_OWNER_NONE,
  SERVER_PASSWORD_SET,
  SERVER_TWO_FACTOR_OFF,
  SERVER_TWO_FACTOR_WAS_OFF,
  serverOwnerBefore,
  serverOwnerIs,
  serverSetupAt,
} from '#server/constants/server'
import { openInstance } from '#server/lib/instance'
import type { ServerCommandOutcome, ServerSettings } from '#server/types/interfaces/server'

export const setupAddress = (settings: ServerSettings, code: string): string => {
  const address = new URL(`${settings.url}${APP_PATHS.DASHBOARD_SETUP}`)
  address.searchParams.set(DASHBOARD_SETUP_CODE_PARAM, code)
  return address.toString()
}

export const hasAccount = async (settings: ServerSettings, email: string): Promise<boolean> => {
  const instance = openInstance(settings)
  try {
    return await instanceHasUser(instance.env, email)
  } finally {
    instance.close()
  }
}

export const shownOwner = async (settings: ServerSettings): Promise<ServerCommandOutcome> => {
  const instance = openInstance(settings)
  try {
    const owner = await instanceOwner(instance.env)
    if (owner) return { done: true, lines: [serverOwnerIs(owner)] }
    const code = await instanceSetupCode(instance.env)
    return {
      done: false,
      lines: [
        SERVER_OWNER_NONE,
        ...(code ? [serverSetupAt(setupAddress(settings, code), code)] : []),
        SERVER_OWNER_BY_COMMAND,
      ],
    }
  } finally {
    instance.close()
  }
}

export const makeOwner = async (
  settings: ServerSettings,
  email: string,
  password?: string,
): Promise<ServerCommandOutcome> => {
  const instance = openInstance(settings)
  try {
    const owned = await makeInstanceOwner(instance.env, { email, password })
    if (!owned.done) return { done: false, lines: owned.problems }
    return {
      done: true,
      lines: [
        owned.made ? SERVER_OWNER_MADE : SERVER_OWNER_HANDED,
        ...(owned.before ? [serverOwnerBefore(owned.before)] : []),
      ],
    }
  } finally {
    instance.close()
  }
}

export const changePassword = async (
  settings: ServerSettings,
  email: string,
  password: string,
): Promise<ServerCommandOutcome> => {
  const instance = openInstance(settings)
  try {
    const set = await setInstancePassword(instance.env, email, password)
    return set.done ? { done: true, lines: [SERVER_PASSWORD_SET] } : { done: false, lines: set.problems }
  } finally {
    instance.close()
  }
}

export const turnOffTwoFactor = async (
  settings: ServerSettings,
  email: string,
): Promise<ServerCommandOutcome> => {
  const instance = openInstance(settings)
  try {
    const reset = await resetInstanceTwoFactor(instance.env, email)
    if (!reset.done) return { done: false, lines: reset.problems }
    return { done: true, lines: [reset.wasOn ? SERVER_TWO_FACTOR_OFF : SERVER_TWO_FACTOR_WAS_OFF] }
  } finally {
    instance.close()
  }
}
