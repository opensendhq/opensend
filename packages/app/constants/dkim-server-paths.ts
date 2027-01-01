import type { DkimServerPaths } from '@/types/interfaces/dkim-server-paths'

export const DKIM_SERVER_PATHS: DkimServerPaths = {
  OPENDKIM_KEYS: '/etc/opendkim/keys/',
  OPENDKIM_KEY_TABLE: '/etc/opendkim/KeyTable',
  OPENDKIM_SIGNING_TABLE: '/etc/opendkim/SigningTable',
  RSPAMD_KEYS: '/var/lib/rspamd/dkim/',
}
