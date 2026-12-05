import type { ClientRegistry } from '@/ts'

export const CLIENT_REGISTRY_KEY: unique symbol = Symbol.for('nextmail.sdk.client.v1')

export const CLIENT_REGISTRY = globalThis as unknown as ClientRegistry