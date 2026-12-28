import {
  DOCS_SAMPLE_RUNS_LIST,
  DOCS_SAMPLE_RUNS_GET,
  DOCS_SAMPLE_RUNS_CANCEL,
  DOCS_SAMPLE_RUNS_RETRY,
} from '@/constants/docs-samples/runs.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_RUNS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_RUNS_LIST,
    "call": "list",
    "scope": "automations:read",
    "alsoNeeds": null,
    "tool": "runs_list",
    "command": "opensend runs list",
    "sdk": true,
    "signedIn": false,
    "namespace": "runs",
    "input": [
      {
        "path": "q",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Text to search for. Only items that contain it are returned.",
        "note": "Up to 40 characters."
      },
      {
        "path": "limit",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to return, from 1 to 100. Without it you get 25."
      },
      {
        "path": "offset",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to skip. Use it with `limit` to read the next page.",
        "note": "Default: `0`."
      },
      {
        "path": "after",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.",
        "note": "Up to 64 characters."
      },
      {
        "path": "before",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.",
        "note": "Up to 64 characters."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation.",
        "note": "Up to 64 characters."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only runs in this state: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.",
        "values": [
          "running",
          "waiting",
          "completed",
          "exited",
          "failed",
          "canceled"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"list\"",
        "required": true,
        "description": "Always `list`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The items on this page."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"automation_run\"",
        "required": true,
        "description": "Always `automation_run`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "data[].automationId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "data[].version",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The version of the automation the run follows. A test run follows the copy you edit, and this is the version published when it ran, 0 when there was none."
      },
      {
        "path": "data[].email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "data[].contactId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of their contact, or `null` for a bare address."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.",
        "values": [
          "running",
          "waiting",
          "completed",
          "exited",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "data[].stepId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is at, or `null` once it has ended."
      },
      {
        "path": "data[].source",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What started it: the name of the event, or `schedule`, `date`, `manual`, `test`, or `backfill` for a person who already fit the trigger when `automations.backfill` took them in."
      },
      {
        "path": "data[].test",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for a test run."
      },
      {
        "path": "data[].reason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why it ended before the end of its path, or `null`.",
        "values": [
          "exit_step",
          "goal",
          "unsubscribed",
          "contact_deleted",
          "automation_deleted",
          "automation_stopped",
          "missing_variable",
          "send_refused",
          "step_failed",
          "canceled"
        ]
      },
      {
        "path": "data[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about how it ended. Empty while it is going on."
      },
      {
        "path": "data[].wakeAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a waiting run goes on, or `null`."
      },
      {
        "path": "data[].startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the run started."
      },
      {
        "path": "data[].finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null`."
      },
      {
        "path": "total",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many items match in all, on every page together."
      },
      {
        "path": "hasMore",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether more items follow this page."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_RUNS_GET,
    "call": "get",
    "scope": "automations:read",
    "alsoNeeds": null,
    "tool": "runs_get",
    "command": "opensend runs get",
    "sdk": true,
    "signedIn": false,
    "namespace": "runs",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"automation_run\"",
        "required": true,
        "description": "Always `automation_run`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The version of the automation the run follows. A test run follows the copy you edit, and this is the version published when it ran, 0 when there was none."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "contactId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of their contact, or `null` for a bare address."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.",
        "values": [
          "running",
          "waiting",
          "completed",
          "exited",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "stepId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is at, or `null` once it has ended."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What started it: the name of the event, or `schedule`, `date`, `manual`, `test`, or `backfill` for a person who already fit the trigger when `automations.backfill` took them in."
      },
      {
        "path": "test",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`true` for a test run."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it ended before the end of its path, or `null`.",
        "values": [
          "exit_step",
          "goal",
          "unsubscribed",
          "contact_deleted",
          "automation_deleted",
          "automation_stopped",
          "missing_variable",
          "send_refused",
          "step_failed",
          "canceled"
        ]
      },
      {
        "path": "detail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about how it ended. Empty while it is going on."
      },
      {
        "path": "wakeAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When a waiting run goes on, or `null`."
      },
      {
        "path": "startedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the run started."
      },
      {
        "path": "finishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The data of what started it, with the answers its `ask_ai` steps saved."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What each step did, oldest first."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the step."
      },
      {
        "path": "steps[].outcome",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: `sent`, `done`, `waiting`, `waited`, `yes`, `no`, `skipped` or `failed`.",
        "values": [
          "sent",
          "done",
          "waiting",
          "waited",
          "yes",
          "no",
          "skipped",
          "failed"
        ]
      },
      {
        "path": "steps[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as why it failed. Often empty."
      },
      {
        "path": "steps[].emailId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it sent, or `null`."
      },
      {
        "path": "steps[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_RUNS_CANCEL,
    "call": "cancel",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "runs_cancel",
    "command": "opensend runs cancel",
    "sdk": true,
    "signedIn": false,
    "namespace": "runs",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"automation_run\"",
        "required": true,
        "description": "Always `automation_run`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The version of the automation the run follows. A test run follows the copy you edit, and this is the version published when it ran, 0 when there was none."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "contactId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of their contact, or `null` for a bare address."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.",
        "values": [
          "running",
          "waiting",
          "completed",
          "exited",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "stepId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is at, or `null` once it has ended."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What started it: the name of the event, or `schedule`, `date`, `manual`, `test`, or `backfill` for a person who already fit the trigger when `automations.backfill` took them in."
      },
      {
        "path": "test",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`true` for a test run."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it ended before the end of its path, or `null`.",
        "values": [
          "exit_step",
          "goal",
          "unsubscribed",
          "contact_deleted",
          "automation_deleted",
          "automation_stopped",
          "missing_variable",
          "send_refused",
          "step_failed",
          "canceled"
        ]
      },
      {
        "path": "detail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about how it ended. Empty while it is going on."
      },
      {
        "path": "wakeAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When a waiting run goes on, or `null`."
      },
      {
        "path": "startedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the run started."
      },
      {
        "path": "finishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The data of what started it, with the answers its `ask_ai` steps saved."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What each step did, oldest first."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the step."
      },
      {
        "path": "steps[].outcome",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: `sent`, `done`, `waiting`, `waited`, `yes`, `no`, `skipped` or `failed`.",
        "values": [
          "sent",
          "done",
          "waiting",
          "waited",
          "yes",
          "no",
          "skipped",
          "failed"
        ]
      },
      {
        "path": "steps[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as why it failed. Often empty."
      },
      {
        "path": "steps[].emailId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it sent, or `null`."
      },
      {
        "path": "steps[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_RUNS_RETRY,
    "call": "retry",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "runs_retry",
    "command": "opensend runs retry",
    "sdk": true,
    "signedIn": false,
    "namespace": "runs",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"automation_run\"",
        "required": true,
        "description": "Always `automation_run`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The version of the automation the run follows. A test run follows the copy you edit, and this is the version published when it ran, 0 when there was none."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "contactId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of their contact, or `null` for a bare address."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.",
        "values": [
          "running",
          "waiting",
          "completed",
          "exited",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "stepId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is at, or `null` once it has ended."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What started it: the name of the event, or `schedule`, `date`, `manual`, `test`, or `backfill` for a person who already fit the trigger when `automations.backfill` took them in."
      },
      {
        "path": "test",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`true` for a test run."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it ended before the end of its path, or `null`.",
        "values": [
          "exit_step",
          "goal",
          "unsubscribed",
          "contact_deleted",
          "automation_deleted",
          "automation_stopped",
          "missing_variable",
          "send_refused",
          "step_failed",
          "canceled"
        ]
      },
      {
        "path": "detail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about how it ended. Empty while it is going on."
      },
      {
        "path": "wakeAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When a waiting run goes on, or `null`."
      },
      {
        "path": "startedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the run started."
      },
      {
        "path": "finishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The data of what started it, with the answers its `ask_ai` steps saved."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What each step did, oldest first."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the step."
      },
      {
        "path": "steps[].outcome",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: `sent`, `done`, `waiting`, `waited`, `yes`, `no`, `skipped` or `failed`.",
        "values": [
          "sent",
          "done",
          "waiting",
          "waited",
          "yes",
          "no",
          "skipped",
          "failed"
        ]
      },
      {
        "path": "steps[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as why it failed. Often empty."
      },
      {
        "path": "steps[].emailId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it sent, or `null`."
      },
      {
        "path": "steps[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      }
    ]
  },
]
