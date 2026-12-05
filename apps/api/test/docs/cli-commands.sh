opensend emails list --status bounced --limit 20
opensend domains update dom_02 --click-tracking
opensend domains update dom_02 --click-tracking false
opensend webhooks create --url https://example.com/hooks/mail --events email.delivered,email.bounced
opensend emails send --tags '{"category":"receipt"}' --json '{"from":"Acme <hello@mail.example.com>","to":"ada@example.com","subject":"Hi","text":"Hello"}'
opensend emails send --help
