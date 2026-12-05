import type { ServerSystemPaths } from '#server/types/interfaces/server-system-paths'

export const serverSystemPaths = (slug: string, command: string): ServerSystemPaths => ({
  settingsDir: `/etc/${slug}`,
  settingsFile: `/etc/${slug}/server.env`,
  proxyFile: `/etc/${slug}/Caddyfile`,
  dataDir: `/var/lib/${slug}`,
  certificateDir: `/var/lib/${slug}/tls`,
  certificateFile: `/var/lib/${slug}/tls/cert.pem`,
  certificateKeyFile: `/var/lib/${slug}/tls/key.pem`,
  appDir: `/opt/${slug}`,
  program: `/opt/${slug}/node_modules/.bin/${command}`,
  wrapper: `/usr/local/bin/${command}`,
  runtime: '/usr/local/bin/bun',
  serviceUnit: `/etc/systemd/system/${slug}.service`,
  certificateUnit: `/etc/systemd/system/${slug}-certificate.service`,
  certificateTimer: `/etc/systemd/system/${slug}-certificate.timer`,
  proxyStore: '/var/lib/caddy/.local/share/caddy/certificates',
})
