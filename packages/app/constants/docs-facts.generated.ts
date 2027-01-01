import type { DashboardDocsFacts } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_FACTS: DashboardDocsFacts = {
  "sdk": {
    "package": "@open-send/sdk",
    "version": "1.10.0",
    "node": "20.3.0",
    "keyEnv": "OPENSEND_API_KEY",
    "urlEnv": "OPENSEND_API_URL",
    "timeoutSeconds": 30,
    "toleranceSeconds": 300,
    "signatureHeader": "opensend-signature",
    "keyed": [
      "emails.send",
      "emails.batch",
      "events.send",
      "threads.reply",
      "threads.forward",
      "drafts.create",
      "drafts.send"
    ],
    "codes": [
      {
        "code": "missing_api_key",
        "message": "No key was given to the client, and none is in the environment."
      },
      {
        "code": "missing_parameter",
        "message": "A value the request needs, such as an id, was not given."
      },
      {
        "code": "network_error",
        "message": "The API could not be reached."
      },
      {
        "code": "timeout",
        "message": "The API did not answer in time."
      },
      {
        "code": "unexpected_response",
        "message": "The API answered with something that is not JSON."
      },
      {
        "code": "invalid_signature",
        "message": "The signature of a webhook is missing, too old or wrong."
      },
      {
        "code": "aborted",
        "message": "The call was given up through its signal before the API answered."
      },
      {
        "code": "invalid_option",
        "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a whole number of milliseconds, or a `maxRetries` outside 0 to 10. `each()` says the same when it is given something that is not a list call of the client, or a list input with `before`."
      },
      {
        "code": "browser_refused",
        "message": "The client was made in a web page, where anyone could read its key. It runs on a server only."
      }
    ]
  },
  "languages": {
    "python": {
      "package": "opensend-sdk",
      "module": "opensend",
      "version": "1.6.0",
      "floor": "3.11",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a number of seconds above 0, or a `max_retries` outside 0 to 10. `each()` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        },
        {
          "code": "browser_refused",
          "message": "The client was made in a web page, where anyone could read its key. It runs on a server only."
        }
      ]
    },
    "ruby": {
      "package": "opensend-sdk",
      "module": "OpenSend",
      "version": "1.3.0",
      "floor": "3.3",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a number of seconds above 0, or a `max_retries` outside 0 to 10. `OpenSend.each` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        },
        {
          "code": "browser_refused",
          "message": "The client was made in a web page, where anyone could read its key. It runs on a server only."
        }
      ]
    },
    "go": {
      "package": "github.com/opensendhq/opensend-go",
      "module": "opensend",
      "version": "1.6.0",
      "floor": "1.26",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "aborted",
          "message": "The context of the call was canceled, or reached its deadline, before the API answered or while the client waited to try again."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not above 0, or a `WithMaxRetries` outside 0 to 10. `Each` says the same when it is given a list input with `Before`."
        },
        {
          "code": "browser_refused",
          "message": "The client was made in a web page, where anyone could read its key. It runs on a server only."
        }
      ]
    },
    "php": {
      "package": "opensend/sdk",
      "module": "OpenSend",
      "version": "1.3.0",
      "floor": "8.2",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a number of seconds above 0, or a `maxRetries` outside 0 to 10. `Client::each` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        }
      ]
    },
    "java": {
      "package": "sh.opensend:opensend",
      "module": "sh.opensend",
      "version": "1.3.0",
      "floor": "17",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "aborted",
          "message": "The thread was interrupted before the API answered or while the client waited to try again."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a duration above 0, or a `maxRetries` outside 0 to 10. `OpenSend.each` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        }
      ]
    },
    "dotnet": {
      "package": "OpenSend",
      "module": "OpenSend",
      "version": "1.3.0",
      "floor": "8",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "aborted",
          "message": "The cancellation token was cancelled before the API answered or while the client waited to try again."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a time span above 0, or a `MaxRetries` outside 0 to 10. `OpenSendClient.EachAsync` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        }
      ]
    },
    "rust": {
      "package": "opensend",
      "module": "opensend",
      "version": "1.3.0",
      "floor": "1.88",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client or a value of a call is wrong: an address that is not https, a timeout that is not above 0, a `max_retries` above 10, or an input that is not a JSON object. `each` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        }
      ]
    }
  },
  "laravel": {
    "package": "opensend/laravel",
    "module": "OpenSend\\Laravel",
    "version": "1.3.0",
    "floor": "8.2",
    "frameworks": [
      "12",
      "13"
    ],
    "mailer": "opensend",
    "configTag": "opensend-config",
    "keyEnv": "OPENSEND_API_KEY",
    "urlEnv": "OPENSEND_API_URL",
    "secretEnv": "OPENSEND_WEBHOOK_SECRET",
    "webhookPath": "opensend/webhook",
    "timeoutSeconds": 30,
    "toleranceSeconds": 300,
    "signatureHeader": "opensend-signature"
  },
  "cli": {
    "bin": "opensend",
    "package": "@open-send/cli",
    "version": "1.7.0",
    "usage": "The OpenSend command line: every tool of the API as a command.\n\nUsage: opensend <command> [flags]\n\nSign in:\n  login                     Sign in from the browser, and save the key as a profile\n  logout                    Remove a profile\n  whoami                    Show the workspace the key belongs to\n  profile list|use          List the profiles, or choose the one to use\n\nThe API:\n  <group> <action>          Call one method, for example opensend emails send\n  commands                  List every command\n  api <verb> <path>         Send a request of your own\n  ask \"<question>\"          Ask the assistant, and confirm a change it proposes\n\nAgents and the shell:\n  mcp serve|tools|config    Serve the tools to an agent, list them, or print a setup\n  completion bash|zsh|fish  Print the completion script of a shell\n\nGroups:\n  account, api-keys, audiences, automations, billing, broadcasts,\n  contact-properties, contacts, domains, drafts, emails, events, images,\n  imports, inbound, inboxes, labels, logs, members, methods, metrics, notes,\n  runs, server, suppressions, templates, threads, topics, webhooks, workspace\n\nFlags:\n  --json                    Print JSON. It is the default when the output is not a terminal\n  --input <json>            The whole input as JSON, as @file, or - for standard input\n  --profile <name>          Use this profile instead of the active one\n  --yes, -y                 Do not ask before removing something\n  --dry-run                 Print the request instead of sending it\n  --all                     Read every page of a list\n  --max <number>            Stop --all after this many items\n  --no-input                Never ask a question\n  --help, -h                Show help, as JSON with --json\n  --version                 Print the version\n\nRun opensend <group> to see its actions.\nOPENSEND_API_KEY, with OPENSEND_API_URL, wins over the active profile.",
    "configHomeEnv": "XDG_CONFIG_HOME",
    "configFolder": ".config",
    "configName": "config.json",
    "defaultProfile": "default",
    "mcpServe": "opensend mcp serve",
    "kinds": [
      {
        "kind": "text",
        "hint": "<text>"
      },
      {
        "kind": "number",
        "hint": "<number>"
      },
      {
        "kind": "flag",
        "hint": ""
      },
      {
        "kind": "list",
        "hint": "<a,b>"
      },
      {
        "kind": "json",
        "hint": "<json>"
      }
    ],
    "flags": [
      {
        "flag": "--json",
        "meaning": "Print JSON. It is the default when the output is not a terminal"
      },
      {
        "flag": "--input <json>",
        "meaning": "The whole input as JSON, as @file, or - for standard input"
      },
      {
        "flag": "--profile <name>",
        "meaning": "Use this profile instead of the active one"
      },
      {
        "flag": "--yes, -y",
        "meaning": "Do not ask before removing something"
      },
      {
        "flag": "--dry-run",
        "meaning": "Print the request instead of sending it"
      },
      {
        "flag": "--all",
        "meaning": "Read every page of a list"
      },
      {
        "flag": "--max <number>",
        "meaning": "Stop --all after this many items"
      },
      {
        "flag": "--no-input",
        "meaning": "Never ask a question"
      },
      {
        "flag": "--help, -h",
        "meaning": "Show help, as JSON with --json"
      },
      {
        "flag": "--version",
        "meaning": "Print the version"
      }
    ],
    "exits": [
      {
        "code": 0,
        "error": null,
        "meaning": "It worked."
      },
      {
        "code": 1,
        "error": "failed",
        "meaning": "The API refused the request, or something else failed."
      },
      {
        "code": 2,
        "error": "usage",
        "meaning": "A command, a flag or a value is wrong. Nothing was sent."
      },
      {
        "code": 3,
        "error": "signed_out",
        "meaning": "No key was found, or the API answered 401 or 403: it did not take the key, or the key may not do this, which is also how a limit of the plan is refused. The JSON error says which."
      },
      {
        "code": 4,
        "error": "not_found",
        "meaning": "What the command names does not exist."
      },
      {
        "code": 5,
        "error": "rate_limited",
        "meaning": "Too many requests. Wait a moment, then try again."
      },
      {
        "code": 6,
        "error": "unreachable",
        "meaning": "The API could not be reached, or failed on its side."
      },
      {
        "code": 7,
        "error": "unconfirmed",
        "meaning": "A removal was not confirmed, so nothing was removed."
      },
      {
        "code": 130,
        "error": null,
        "meaning": "Stopped with Ctrl+C."
      }
    ],
    "clients": [
      {
        "id": "claude-code",
        "typed": "claude-code",
        "name": "Claude Code",
        "how": "Run this in a terminal:",
        "config": "claude mcp add --scope user opensend -- opensend mcp serve"
      },
      {
        "id": "claude-desktop",
        "typed": "claude-desktop",
        "name": "Claude Desktop",
        "how": "Add this to claude_desktop_config.json, which Settings, Developer, Edit Config opens:",
        "config": "{\n  \"mcpServers\": {\n    \"opensend\": {\n      \"command\": \"opensend\",\n      \"args\": [\n        \"mcp\",\n        \"serve\"\n      ]\n    }\n  }\n}"
      },
      {
        "id": "cursor",
        "typed": "grok-build",
        "name": "Grok Build",
        "how": "Add this to ~/.cursor/mcp.json, or to .cursor/mcp.json in a project. Grok Build, which Cursor became, reads those files:",
        "config": "{\n  \"mcpServers\": {\n    \"opensend\": {\n      \"command\": \"opensend\",\n      \"args\": [\n        \"mcp\",\n        \"serve\"\n      ]\n    }\n  }\n}"
      },
      {
        "id": "vscode",
        "typed": "vscode",
        "name": "VS Code",
        "how": "Add this to .mcp.json at the root of a project, or to ~/.copilot/mcp-config.json for every project:",
        "config": "{\n  \"mcpServers\": {\n    \"opensend\": {\n      \"type\": \"stdio\",\n      \"command\": \"opensend\",\n      \"args\": [\n        \"mcp\",\n        \"serve\"\n      ]\n    }\n  }\n}"
      },
      {
        "id": "codex",
        "typed": "codex",
        "name": "Codex",
        "how": "Add this to ~/.codex/config.toml:",
        "config": "[mcp_servers.opensend]\ncommand = \"opensend\"\nargs = [\"mcp\", \"serve\"]"
      },
      {
        "id": "gemini",
        "typed": "gemini",
        "name": "Gemini CLI",
        "how": "Add this to ~/.gemini/settings.json:",
        "config": "{\n  \"mcpServers\": {\n    \"opensend\": {\n      \"command\": \"opensend\",\n      \"args\": [\n        \"mcp\",\n        \"serve\"\n      ]\n    }\n  }\n}"
      }
    ]
  },
  "counts": {
    "scopes": 31,
    "kinds": 9,
    "errors": 158,
    "events": 40
  },
  "setups": {
    "python": "from opensend import OpenSend\n\nopensend = OpenSend()",
    "ruby": "require \"opensend\"\n\nopensend = OpenSend::Client.new",
    "go": "package main\n\nimport (\n\t\"context\"\n\t\"fmt\"\n\t\"log\"\n\n\t\"github.com/opensendhq/opensend-go\"\n)\n\nfunc main() {\n\tclient, err := opensend.NewClient()\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\taccount, err := client.Account.Get(context.Background())\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\tfmt.Println(account.Kind)\n}",
    "php": "<?php\n\nrequire 'vendor/autoload.php';\n\n$opensend = new OpenSend\\Client();",
    "java": "import sh.opensend.OpenSend;\n\nOpenSend opensend = new OpenSend();",
    "dotnet": "using OpenSend;\n\nvar opensend = new OpenSendClient();",
    "rust": "use opensend::Client;\n\nlet opensend = Client::new()?;"
  }
}
