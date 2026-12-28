<?php

declare(strict_types=1);

namespace OpenSend;

use Closure;

trait ClientResources
{
    public readonly Resources\Emails $emails;

    public readonly Resources\Broadcasts $broadcasts;

    public readonly Resources\Audiences $audiences;

    public readonly Resources\Templates $templates;

    public readonly Resources\Automations $automations;

    public readonly Resources\Runs $runs;

    public readonly Resources\Events $events;

    public readonly Resources\Metrics $metrics;

    public readonly Resources\Domains $domains;

    public readonly Resources\ApiKeys $apiKeys;

    public readonly Resources\Webhooks $webhooks;

    public readonly Resources\Imports $imports;

    public readonly Resources\Images $images;

    public readonly Resources\Billing $billing;

    public readonly Resources\Contacts $contacts;

    public readonly Resources\ContactProperties $contactProperties;

    public readonly Resources\Topics $topics;

    public readonly Resources\Suppressions $suppressions;

    public readonly Resources\Inbound $inbound;

    public readonly Resources\Inboxes $inboxes;

    public readonly Resources\Labels $labels;

    public readonly Resources\Threads $threads;

    public readonly Resources\Notes $notes;

    public readonly Resources\Drafts $drafts;

    public readonly Resources\Logs $logs;

    public readonly Resources\Workspace $workspace;

    public readonly Resources\Members $members;

    public readonly Resources\Server $server;

    public readonly Resources\Account $account;

    public readonly Resources\Methods $methods;

    public readonly Resources\Ask $ask;

    private function bindResources(Closure $send): void
    {
        $this->emails = new Resources\Emails($send);
        $this->broadcasts = new Resources\Broadcasts($send);
        $this->audiences = new Resources\Audiences($send);
        $this->templates = new Resources\Templates($send);
        $this->automations = new Resources\Automations($send);
        $this->runs = new Resources\Runs($send);
        $this->events = new Resources\Events($send);
        $this->metrics = new Resources\Metrics($send);
        $this->domains = new Resources\Domains($send);
        $this->apiKeys = new Resources\ApiKeys($send);
        $this->webhooks = new Resources\Webhooks($send);
        $this->imports = new Resources\Imports($send);
        $this->images = new Resources\Images($send);
        $this->billing = new Resources\Billing($send);
        $this->contacts = new Resources\Contacts($send);
        $this->contactProperties = new Resources\ContactProperties($send);
        $this->topics = new Resources\Topics($send);
        $this->suppressions = new Resources\Suppressions($send);
        $this->inbound = new Resources\Inbound($send);
        $this->inboxes = new Resources\Inboxes($send);
        $this->labels = new Resources\Labels($send);
        $this->threads = new Resources\Threads($send);
        $this->notes = new Resources\Notes($send);
        $this->drafts = new Resources\Drafts($send);
        $this->logs = new Resources\Logs($send);
        $this->workspace = new Resources\Workspace($send);
        $this->members = new Resources\Members($send);
        $this->server = new Resources\Server($send);
        $this->account = new Resources\Account($send);
        $this->methods = new Resources\Methods($send);
        $this->ask = new Resources\Ask($send);
    }
}
