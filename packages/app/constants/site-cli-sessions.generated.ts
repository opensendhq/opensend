import type { DashboardCliPrint } from '@repo/api/types/interfaces/dashboard-cli-sessions'

export const SITE_CLI_SESSIONS: Record<string, DashboardCliPrint> = {
  "domains": {
    "typed": "opensend domains list",
    "printed": "ID      NAME              STATUS    REGION\ndom_02  news.example.com  pending   eu-west-1\ndom_01  mail.example.com  verified  us-east-1\ndom_03  example.org       failed    ap-northeast-1",
    "exit": 0
  },
  "bounced": {
    "typed": "opensend emails list --status bounced",
    "printed": "ID     FROM                           TO\nem_04  Acme <hello@mail.example.com>  margaret@example.net",
    "exit": 0
  },
  "dry-run": {
    "typed": "opensend emails send \\\n  --from 'Acme <hello@mail.example.com>' \\\n  --to ada@example.com \\\n  --subject 'Your receipt' \\\n  --text 'Thanks for your order.' \\\n  --dry-run",
    "printed": "POST https://api.opensend.sh/v1/emails\n{\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": [\n    \"ada@example.com\"\n  ],\n  \"subject\": \"Your receipt\",\n  \"text\": \"Thanks for your order.\"\n}",
    "exit": 0
  },
  "table": {
    "typed": "opensend audiences list",
    "printed": "ID      NAME             CONTACTS  SUBSCRIBED\naud_03  Beta testers     248       244\naud_02  Product updates  3912      3845\naud_01  Newsletter       12482     12105",
    "exit": 0
  },
  "json": {
    "typed": "opensend audiences list --limit 1 --json",
    "printed": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"audience\",\n      \"id\": \"aud_03\",\n      \"name\": \"Beta testers\",\n      \"contacts\": 248,\n      \"subscribed\": 244,\n      \"unsubscribed\": 4,\n      \"createdAt\": \"2026-11-22T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 3,\n  \"hasMore\": true\n}",
    "exit": 0
  },
  "missing": {
    "typed": "opensend domains get dom_99; echo $?",
    "printed": "error: There is no domain with the id dom_99.\n  not_found, status 404, request req_5b21c0f0e6a94d37\n4",
    "exit": 4
  },
  "logs": {
    "typed": "opensend logs list --outcome client_error",
    "printed": "ID      METHOD  PATH              STATUS  OUTCOME       DURATION MS\nlog_07  POST    /emails           422     client_error  9\nlog_05  POST    /emails           422     client_error  17\nlog_04  DELETE  /api-keys/key_09  404     client_error  21",
    "exit": 0
  },
  "profiles": {
    "typed": "opensend profile list",
    "printed": "PROFILE  ACTIVE  WORKSPACE  ADDRESS\nserver   no      Acme Mail  https://mail.example.com\ndefault  yes     Acme Mail  https://api.opensend.sh",
    "exit": 0
  },
  "switch": {
    "typed": "opensend profile use server",
    "printed": "Commands now use profile server.",
    "exit": 0
  }
}
