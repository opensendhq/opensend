import {
  instanceHasUser,
  instanceOwner,
  makeInstanceOwner,
  setInstancePassword,
} from '@repo/api/lib/dashboard/instance'
import {
  SERVER_OWNER_HANDED,
  SERVER_OWNER_MADE,
  SERVER_OWNER_NONE,
  SERVER_PASSWORD_SET,
  serverOwnerBefore,
  serverOwnerIs,
} from '#server/constants/server'
import { openInstance } from '#server/lib/instance'
import type { ServerCommandOutcome, ServerSettings } from '#server/types/interfaces/server'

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
    return owner
      ? { done: true, lines: [serverOwnerIs(owner)] }
      : { done: false, lines: [SERVER_OWNER_NONE] }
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
