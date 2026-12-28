<p align="center">
  <a href="https://opensend.sh"><img src="https://opensend.sh/favicon.svg" alt="OpenSend" width="68"></a>
</p>

# @open-send/cli

Every tool of the OpenSend API as a command: send email, manage inboxes, domains, contacts,
broadcasts, templates, automations and webhooks, and read logs and metrics, from a terminal, a
script or an agent. The command is `opensend`, and it needs Node.js 20.3 or newer.

## Install it

```bash
npm install --global @open-send/cli
```

Or run it once without installing: `npx @open-send/cli --help`.

## Sign in

```bash
opensend login
```

It opens the dashboard in your browser. You pick the workspace and the access, `full` or
`sending`, and a key made for this computer is saved as a profile in
`~/.config/opensend/config.json`, which only you can read. When `XDG_CONFIG_HOME` holds a full
path, the file moves to `$XDG_CONFIG_HOME/opensend/config.json`. Keep one profile for each
workspace or server, and pick one with `--profile`.

If your profile page asks programs for your two-factor code, the browser asks for it before you
allow the command line, and the key lasts one hour. After that a command says so, and `login`
signs it in again.

- `--no-browser` prints the address to open instead of opening it.
- `--with-token` takes a key you made in the dashboard instead: it asks for it without showing
  it in a terminal, and reads it from standard input in a script.
- `--api-url https://mail.example.com` signs in to a server of your own.
- In a CI job, set `OPENSEND_API_KEY`, and `OPENSEND_API_URL` for a server of your own. They
  take over from the saved profile, so the job needs no login.

## Use it

```bash
opensend whoami
opensend domains list
opensend emails send --from "Acme <hello@mail.example.com>" --to ada@example.com \
  --subject "Your receipt" --text "Thanks for your order."
opensend emails list --all --max 500 --json | jq '.data | length'
```

A command is `opensend <group> <action>`, then the ids its address needs, then the input as
flags. `--input` takes the whole input as JSON instead, from a file with `@file.json` or from
standard input with `-`. `--help` after any command lists its flags and names the request it
sends and its page in the docs. `opensend commands` lists every command, and so does
https://opensend.sh/docs/commands. In a terminal it prints tables, and with `--json` or in a
pipe the API's JSON as it came. `--dry-run` prints the request without sending it: its verb,
address and body. A command that removes something asks first, or needs `--yes` when no one
can answer.

`opensend api <verb> <path>` sends a request no command covers, and `opensend completion
<bash|zsh|fish>` prints a completion script.

`opensend ask "How many emails bounced this week?"` asks the assistant. When it proposes a
change, the change runs only after you type y, or with `--yes`; with no one to answer, it is
refused with exit code 7 and nothing changes. The assistant can read the mail you received, and
anyone can write to you, so leave `--yes` out of a script that asks about received mail: read the
proposal first.

## Agents

```bash
opensend mcp config claude-code
opensend mcp serve
```

`mcp serve` speaks MCP over standard input and output with the key of your profile, so the
settings of the agent hold no key. `mcp config <client>` prints the setup for Claude Code,
Claude Desktop, Grok Build (formerly Cursor, as `grok-build` or `cursor`), VS Code (its
`.mcp.json`), Codex and Gemini CLI. The setup names the `opensend` command when it is
installed, and `npx -y @open-send/cli` when you ran it with npx or bunx. Claude
Desktop does not look in the folders your shell does, so once the command line is installed,
its setup names Node.js and the command line by their full paths instead: print it again after
you upgrade either. An agent can also connect to the hosted server at
`https://mcp.opensend.sh` and sign in from the browser. A server of your own has it at `/mcp`.

## Exit codes

| Code | Meaning |
| --- | --- |
| 0 | It worked. |
| 1 | The API refused the request, or something else failed. |
| 2 | A command, a flag or a value is wrong. Nothing was sent. |
| 3 | No key was found, or the API answered 401 or 403: it did not take the key, or the key may not do this, which is also how a limit of the plan is refused. The JSON error says which. |
| 4 | What the command names does not exist. |
| 5 | Too many requests. |
| 6 | The API could not be reached, or failed on its side. |
| 7 | A removal was not confirmed, so nothing was removed. |
| 130 | You stopped it with Ctrl-C. |

With `--json`, an error goes to standard error as one JSON object, `{ "error": { ... } }`,
with its code, message, HTTP status and request id.

## Versions

The command line follows semantic versioning: a minor version adds commands and flags and
carries fixes too, and a major version is the only one that removes or changes them. `opensend --version` prints yours.

- Guide: https://opensend.sh/docs/cli
- Changelog: https://opensend.sh/changelog/cli

## Security

The command line keeps your keys in a file only you can read, and sends them only over `https`,
or over plain `http` to this computer. Report a vulnerability privately to
support@opensend.sh, not in a public issue. https://opensend.sh/.well-known/security.txt says
the same.

## Support

Questions and problems: https://opensend.sh/contact, or support@opensend.sh.

## License

MIT. The page a sign-in ends on is set in Geist, whose license is in `OFL.txt`.
