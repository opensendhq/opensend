export const SERVICE_SECURE_PROTOCOL: string = 'https:'

export const SERVICE_LOCAL_HOSTS: readonly string[] = ['localhost', '127.0.0.1', '[::1]']

export const SERVICE_RETRY_HEADER: string = 'retry-after'

export const SERVICE_LOST_FAULTS: readonly string[] = [
  'TimeoutError',
  'AbortError',
  'ConnectionClosed',
  'ECONNRESET',
]
