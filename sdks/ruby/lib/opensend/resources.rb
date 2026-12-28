# frozen_string_literal: true

module OpenSend
  module Resources
    class Emails < Resource
      def send(params = nil, idempotency_key: nil, **fields)
        transmit("emails.send", "POST", "/v1/emails", nil, params, fields, idempotency_key)
      end

      def batch(params = nil, idempotency_key: nil, **fields)
        transmit("emails.batch", "POST", "/v1/emails/batch", nil, params, fields, idempotency_key)
      end

      def update(id = nil, params = nil, **fields)
        transmit("emails.update", "PATCH", "/v1/emails/:id", id, params, fields)
      end

      def cancel(id = nil)
        transmit("emails.cancel", "POST", "/v1/emails/:id/cancel", id, nil, nil)
      end

      def get(id = nil)
        transmit("emails.get", "GET", "/v1/emails/:id", id, nil, nil)
      end

      def list(params = nil, **fields)
        transmit("emails.list", "GET", "/v1/emails", nil, params, fields)
      end
    end

    class Broadcasts < Resource
      def create(params = nil, **fields)
        transmit("broadcasts.create", "POST", "/v1/broadcasts", nil, params, fields)
      end

      def update(id = nil, params = nil, **fields)
        transmit("broadcasts.update", "PATCH", "/v1/broadcasts/:id", id, params, fields)
      end

      def edit(id = nil, params = nil, **fields)
        transmit("broadcasts.edit", "POST", "/v1/broadcasts/:id/edit", id, params, fields)
      end

      def send(id = nil, params = nil, **fields)
        transmit("broadcasts.send", "POST", "/v1/broadcasts/:id/send", id, params, fields)
      end

      def test(id = nil, params = nil, **fields)
        transmit("broadcasts.test", "POST", "/v1/broadcasts/:id/test", id, params, fields)
      end

      def duplicate(id = nil, params = nil, **fields)
        transmit("broadcasts.duplicate", "POST", "/v1/broadcasts/:id/duplicate", id, params, fields)
      end

      def get(id = nil)
        transmit("broadcasts.get", "GET", "/v1/broadcasts/:id", id, nil, nil)
      end

      def list(params = nil, **fields)
        transmit("broadcasts.list", "GET", "/v1/broadcasts", nil, params, fields)
      end

      def remove(id = nil)
        transmit("broadcasts.remove", "DELETE", "/v1/broadcasts/:id", id, nil, nil)
      end
    end

    class Audiences < Resource
      def create(params = nil, **fields)
        transmit("audiences.create", "POST", "/v1/audiences", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("audiences.list", "GET", "/v1/audiences", nil, params, fields)
      end

      def get(id = nil)
        transmit("audiences.get", "GET", "/v1/audiences/:id", id, nil, nil)
      end

      def update(id = nil, params = nil, **fields)
        transmit("audiences.update", "PATCH", "/v1/audiences/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("audiences.remove", "DELETE", "/v1/audiences/:id", id, nil, nil)
      end

      def join(id = nil, params = nil, **fields)
        transmit("audiences.join", "POST", "/v1/audiences/:id/contacts/:contact", id, params, fields)
      end

      def leave(id = nil, params = nil, **fields)
        transmit("audiences.leave", "DELETE", "/v1/audiences/:id/contacts/:contact", id, params, fields)
      end
    end

    class Templates < Resource
      def create(params = nil, **fields)
        transmit("templates.create", "POST", "/v1/templates", nil, params, fields)
      end

      def get(id = nil)
        transmit("templates.get", "GET", "/v1/templates/:id", id, nil, nil)
      end

      def list(params = nil, **fields)
        transmit("templates.list", "GET", "/v1/templates", nil, params, fields)
      end

      def update(id = nil, params = nil, **fields)
        transmit("templates.update", "PATCH", "/v1/templates/:id", id, params, fields)
      end

      def edit(id = nil, params = nil, **fields)
        transmit("templates.edit", "POST", "/v1/templates/:id/edit", id, params, fields)
      end

      def publish(id = nil)
        transmit("templates.publish", "POST", "/v1/templates/:id/publish", id, nil, nil)
      end

      def test(id = nil, params = nil, **fields)
        transmit("templates.test", "POST", "/v1/templates/:id/test", id, params, fields)
      end

      def render(params = nil, **fields)
        transmit("templates.render", "POST", "/v1/templates/render", nil, params, fields)
      end

      def duplicate(id = nil, params = nil, **fields)
        transmit("templates.duplicate", "POST", "/v1/templates/:id/duplicate", id, params, fields)
      end

      def versions(id = nil, params = nil, **fields)
        transmit("templates.versions", "GET", "/v1/templates/:id/versions", id, params, fields)
      end

      def version(id = nil, params = nil, **fields)
        transmit("templates.version", "GET", "/v1/templates/:id/versions/:version", id, params, fields)
      end

      def restore(id = nil, params = nil, **fields)
        transmit("templates.restore", "POST", "/v1/templates/:id/versions/:version/restore", id, params, fields)
      end

      def remove(id = nil)
        transmit("templates.remove", "DELETE", "/v1/templates/:id", id, nil, nil)
      end

      def starters(params = nil, **fields)
        transmit("templates.starters", "GET", "/v1/template-starters", nil, params, fields)
      end

      def starter(id = nil, params = nil, **fields)
        transmit("templates.starter", "GET", "/v1/template-starters/:id", id, params, fields)
      end
    end

    class Automations < Resource
      def create(params = nil, **fields)
        transmit("automations.create", "POST", "/v1/automations", nil, params, fields)
      end

      def update(id = nil, params = nil, **fields)
        transmit("automations.update", "PATCH", "/v1/automations/:id", id, params, fields)
      end

      def publish(id = nil)
        transmit("automations.publish", "POST", "/v1/automations/:id/publish", id, nil, nil)
      end

      def pause(id = nil, params = nil, **fields)
        transmit("automations.pause", "POST", "/v1/automations/:id/pause", id, params, fields)
      end

      def resume(id = nil)
        transmit("automations.resume", "POST", "/v1/automations/:id/resume", id, nil, nil)
      end

      def test(id = nil, params = nil, **fields)
        transmit("automations.test", "POST", "/v1/automations/:id/test", id, params, fields)
      end

      def enroll(id = nil, params = nil, **fields)
        transmit("automations.enroll", "POST", "/v1/automations/:id/enroll", id, params, fields)
      end

      def duplicate(id = nil, params = nil, **fields)
        transmit("automations.duplicate", "POST", "/v1/automations/:id/duplicate", id, params, fields)
      end

      def get(id = nil)
        transmit("automations.get", "GET", "/v1/automations/:id", id, nil, nil)
      end

      def list(params = nil, **fields)
        transmit("automations.list", "GET", "/v1/automations", nil, params, fields)
      end

      def remove(id = nil)
        transmit("automations.remove", "DELETE", "/v1/automations/:id", id, nil, nil)
      end

      def versions(id = nil, params = nil, **fields)
        transmit("automations.versions", "GET", "/v1/automations/:id/versions", id, params, fields)
      end

      def version(id = nil, params = nil, **fields)
        transmit("automations.version", "GET", "/v1/automations/:id/versions/:version", id, params, fields)
      end

      def restore(id = nil, params = nil, **fields)
        transmit("automations.restore", "POST", "/v1/automations/:id/versions/:version/restore", id, params, fields)
      end

      def backfill(id = nil)
        transmit("automations.backfill", "POST", "/v1/automations/:id/backfill", id, nil, nil)
      end
    end

    class Runs < Resource
      def list(params = nil, **fields)
        transmit("runs.list", "GET", "/v1/automations/:automationId/runs", nil, params, fields)
      end

      def get(id = nil, params = nil, **fields)
        transmit("runs.get", "GET", "/v1/automations/:automationId/runs/:id", id, params, fields)
      end

      def cancel(id = nil, params = nil, **fields)
        transmit("runs.cancel", "POST", "/v1/automations/:automationId/runs/:id/cancel", id, params, fields)
      end

      def retry(id = nil, params = nil, **fields)
        transmit("runs.retry", "POST", "/v1/automations/:automationId/runs/:id/retry", id, params, fields)
      end
    end

    class Events < Resource
      def send(params = nil, idempotency_key: nil, **fields)
        transmit("events.send", "POST", "/v1/events/send", nil, params, fields, idempotency_key)
      end

      def create(params = nil, **fields)
        transmit("events.create", "POST", "/v1/events", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("events.list", "GET", "/v1/events", nil, params, fields)
      end

      def get(id = nil)
        transmit("events.get", "GET", "/v1/events/:id", id, nil, nil)
      end

      def update(id = nil, params = nil, **fields)
        transmit("events.update", "PATCH", "/v1/events/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("events.remove", "DELETE", "/v1/events/:id", id, nil, nil)
      end
    end

    class Metrics < Resource
      def get(params = nil, **fields)
        transmit("metrics.get", "GET", "/v1/metrics", nil, params, fields)
      end

      def inspect_(params = nil, **fields)
        transmit("metrics.inspect_", "GET", "/v1/metrics/statistics", nil, params, fields)
      end
    end

    class Domains < Resource
      def create(params = nil, **fields)
        transmit("domains.create", "POST", "/v1/domains", nil, params, fields)
      end

      def verify(id = nil)
        transmit("domains.verify", "POST", "/v1/domains/:id/verify", id, nil, nil)
      end

      def connections
        transmit("domains.connections", "GET", "/v1/domains/connections", nil, nil, nil)
      end

      def connect
        transmit("domains.connect", "POST", "/v1/domains/connections", nil, nil, nil)
      end

      def disconnect(id = nil)
        transmit("domains.disconnect", "DELETE", "/v1/domains/connections/:id", id, nil, nil)
      end

      def get(id = nil)
        transmit("domains.get", "GET", "/v1/domains/:id", id, nil, nil)
      end

      def list(params = nil, **fields)
        transmit("domains.list", "GET", "/v1/domains", nil, params, fields)
      end

      def update(id = nil, params = nil, **fields)
        transmit("domains.update", "PATCH", "/v1/domains/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("domains.remove", "DELETE", "/v1/domains/:id", id, nil, nil)
      end

      def dns(id = nil)
        transmit("domains.dns", "GET", "/v1/domains/:id/dns", id, nil, nil)
      end

      def publish(id = nil, params = nil, **fields)
        transmit("domains.publish", "POST", "/v1/domains/:id/publish", id, params, fields)
      end
    end

    class ApiKeys < Resource
      def create(params = nil, **fields)
        transmit("api_keys.create", "POST", "/v1/api-keys", nil, params, fields)
      end

      def enroll(params = nil, **fields)
        transmit("api_keys.enroll", "POST", "/v1/api-keys/enroll", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("api_keys.list", "GET", "/v1/api-keys", nil, params, fields)
      end

      def remove(id = nil)
        transmit("api_keys.remove", "DELETE", "/v1/api-keys/:id", id, nil, nil)
      end
    end

    class Webhooks < Resource
      def create(params = nil, **fields)
        transmit("webhooks.create", "POST", "/v1/webhooks", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("webhooks.list", "GET", "/v1/webhooks", nil, params, fields)
      end

      def update(id = nil, params = nil, **fields)
        transmit("webhooks.update", "PATCH", "/v1/webhooks/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("webhooks.remove", "DELETE", "/v1/webhooks/:id", id, nil, nil)
      end

      def test(id = nil)
        transmit("webhooks.test", "POST", "/v1/webhooks/:id/test", id, nil, nil)
      end

      def deliveries(id = nil, params = nil, **fields)
        transmit("webhooks.deliveries", "GET", "/v1/webhooks/:id/deliveries", id, params, fields)
      end

      def redeliver(id = nil, params = nil, **fields)
        transmit("webhooks.redeliver", "POST", "/v1/webhooks/:id/deliveries/:deliveryId/redeliver", id, params, fields)
      end
    end

    class Imports < Resource
      def inspect_(params = nil, **fields)
        transmit("imports.inspect_", "POST", "/v1/imports/inspect", nil, params, fields)
      end

      def create(params = nil, **fields)
        transmit("imports.create", "POST", "/v1/imports", nil, params, fields)
      end

      def get(id = nil)
        transmit("imports.get", "GET", "/v1/imports/:id", id, nil, nil)
      end

      def list(params = nil, **fields)
        transmit("imports.list", "GET", "/v1/imports", nil, params, fields)
      end

      def cancel(id = nil)
        transmit("imports.cancel", "POST", "/v1/imports/:id/cancel", id, nil, nil)
      end
    end

    class Images < Resource
      def add(params = nil, **fields)
        transmit("images.add", "POST", "/v1/images", nil, params, fields)
      end

      def upload(params = nil, **fields)
        transmit("images.upload", "POST", "/v1/images/upload", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("images.list", "GET", "/v1/images", nil, params, fields)
      end

      def get(id = nil)
        transmit("images.get", "GET", "/v1/images/:id", id, nil, nil)
      end

      def remove(id = nil)
        transmit("images.remove", "DELETE", "/v1/images/:id", id, nil, nil)
      end
    end

    class Billing < Resource
      def plans
        transmit("billing.plans", "GET", "/v1/billing/plans", nil, nil, nil)
      end

      def checkout(params = nil, **fields)
        transmit("billing.checkout", "POST", "/v1/billing/checkout", nil, params, fields)
      end

      def portal
        transmit("billing.portal", "POST", "/v1/billing/portal", nil, nil, nil)
      end

      def invoices
        transmit("billing.invoices", "GET", "/v1/billing/invoices", nil, nil, nil)
      end
    end

    class Contacts < Resource
      def create(params = nil, **fields)
        transmit("contacts.create", "POST", "/v1/contacts", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("contacts.list", "GET", "/v1/contacts", nil, params, fields)
      end

      def get(id = nil)
        transmit("contacts.get", "GET", "/v1/contacts/:id", id, nil, nil)
      end

      def update(id = nil, params = nil, **fields)
        transmit("contacts.update", "PATCH", "/v1/contacts/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("contacts.remove", "DELETE", "/v1/contacts/:id", id, nil, nil)
      end
    end

    class ContactProperties < Resource
      def create(params = nil, **fields)
        transmit("contact_properties.create", "POST", "/v1/contact-properties", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("contact_properties.list", "GET", "/v1/contact-properties", nil, params, fields)
      end

      def get(id = nil)
        transmit("contact_properties.get", "GET", "/v1/contact-properties/:id", id, nil, nil)
      end

      def update(id = nil, params = nil, **fields)
        transmit("contact_properties.update", "PATCH", "/v1/contact-properties/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("contact_properties.remove", "DELETE", "/v1/contact-properties/:id", id, nil, nil)
      end
    end

    class Topics < Resource
      def create(params = nil, **fields)
        transmit("topics.create", "POST", "/v1/topics", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("topics.list", "GET", "/v1/topics", nil, params, fields)
      end

      def get(id = nil)
        transmit("topics.get", "GET", "/v1/topics/:id", id, nil, nil)
      end

      def update(id = nil, params = nil, **fields)
        transmit("topics.update", "PATCH", "/v1/topics/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("topics.remove", "DELETE", "/v1/topics/:id", id, nil, nil)
      end
    end

    class Suppressions < Resource
      def create(params = nil, **fields)
        transmit("suppressions.create", "POST", "/v1/suppressions", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("suppressions.list", "GET", "/v1/suppressions", nil, params, fields)
      end

      def remove(id = nil)
        transmit("suppressions.remove", "DELETE", "/v1/suppressions/:id", id, nil, nil)
      end
    end

    class Inbound < Resource
      def list(params = nil, **fields)
        transmit("inbound.list", "GET", "/v1/inbound", nil, params, fields)
      end

      def get(id = nil)
        transmit("inbound.get", "GET", "/v1/inbound/:id", id, nil, nil)
      end

      def attachments(id = nil)
        transmit("inbound.attachments", "GET", "/v1/inbound/:id/attachments", id, nil, nil)
      end

      def attachment(id = nil, params = nil, **fields)
        transmit("inbound.attachment", "GET", "/v1/inbound/:id/attachments/:attachment", id, params, fields)
      end

      def update(id = nil, params = nil, **fields)
        transmit("inbound.update", "PATCH", "/v1/inbound/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("inbound.remove", "DELETE", "/v1/inbound/:id", id, nil, nil)
      end
    end

    class Inboxes < Resource
      def create(params = nil, **fields)
        transmit("inboxes.create", "POST", "/v1/inboxes", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("inboxes.list", "GET", "/v1/inboxes", nil, params, fields)
      end

      def get(id = nil)
        transmit("inboxes.get", "GET", "/v1/inboxes/:id", id, nil, nil)
      end

      def update(id = nil, params = nil, **fields)
        transmit("inboxes.update", "PATCH", "/v1/inboxes/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("inboxes.remove", "DELETE", "/v1/inboxes/:id", id, nil, nil)
      end
    end

    class Labels < Resource
      def create(id = nil, params = nil, **fields)
        transmit("labels.create", "POST", "/v1/inboxes/:id/labels", id, params, fields)
      end

      def update(id = nil, params = nil, **fields)
        transmit("labels.update", "PATCH", "/v1/inboxes/:id/labels/:label", id, params, fields)
      end

      def remove(id = nil, params = nil, **fields)
        transmit("labels.remove", "DELETE", "/v1/inboxes/:id/labels/:label", id, params, fields)
      end
    end

    class Threads < Resource
      def list(params = nil, **fields)
        transmit("threads.list", "GET", "/v1/threads", nil, params, fields)
      end

      def get(id = nil)
        transmit("threads.get", "GET", "/v1/threads/:id", id, nil, nil)
      end

      def emails(id = nil, params = nil, **fields)
        transmit("threads.emails", "GET", "/v1/threads/:id/emails", id, params, fields)
      end

      def reply(id = nil, params = nil, idempotency_key: nil, **fields)
        transmit("threads.reply", "POST", "/v1/threads/:id/reply", id, params, fields, idempotency_key)
      end

      def forward(id = nil, params = nil, idempotency_key: nil, **fields)
        transmit("threads.forward", "POST", "/v1/threads/:id/forward", id, params, fields, idempotency_key)
      end

      def update(id = nil, params = nil, **fields)
        transmit("threads.update", "PATCH", "/v1/threads/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("threads.remove", "DELETE", "/v1/threads/:id", id, nil, nil)
      end
    end

    class Notes < Resource
      def create(id = nil, params = nil, **fields)
        transmit("notes.create", "POST", "/v1/threads/:id/notes", id, params, fields)
      end

      def remove(id = nil, params = nil, **fields)
        transmit("notes.remove", "DELETE", "/v1/threads/:id/notes/:note", id, params, fields)
      end
    end

    class Drafts < Resource
      def create(params = nil, idempotency_key: nil, **fields)
        transmit("drafts.create", "POST", "/v1/drafts", nil, params, fields, idempotency_key)
      end

      def list(params = nil, **fields)
        transmit("drafts.list", "GET", "/v1/drafts", nil, params, fields)
      end

      def get(id = nil)
        transmit("drafts.get", "GET", "/v1/drafts/:id", id, nil, nil)
      end

      def update(id = nil, params = nil, **fields)
        transmit("drafts.update", "PATCH", "/v1/drafts/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("drafts.remove", "DELETE", "/v1/drafts/:id", id, nil, nil)
      end

      def send(id = nil, params = nil, idempotency_key: nil, **fields)
        transmit("drafts.send", "POST", "/v1/drafts/:id/send", id, params, fields, idempotency_key)
      end

      def write(params = nil, **fields)
        transmit("drafts.write", "POST", "/v1/drafts/write", nil, params, fields)
      end
    end

    class Logs < Resource
      def list(params = nil, **fields)
        transmit("logs.list", "GET", "/v1/logs", nil, params, fields)
      end

      def get(id = nil)
        transmit("logs.get", "GET", "/v1/logs/:id", id, nil, nil)
      end
    end

    class Workspace < Resource
      def get
        transmit("workspace.get", "GET", "/v1/workspace", nil, nil, nil)
      end

      def update(params = nil, **fields)
        transmit("workspace.update", "PATCH", "/v1/workspace", nil, params, fields)
      end
    end

    class Members < Resource
      def invite(params = nil, **fields)
        transmit("members.invite", "POST", "/v1/members", nil, params, fields)
      end

      def list(params = nil, **fields)
        transmit("members.list", "GET", "/v1/members", nil, params, fields)
      end

      def update(id = nil, params = nil, **fields)
        transmit("members.update", "PATCH", "/v1/members/:id", id, params, fields)
      end

      def remove(id = nil)
        transmit("members.remove", "DELETE", "/v1/members/:id", id, nil, nil)
      end
    end

    class Server < Resource
      def get
        transmit("server.get", "GET", "/v1/server", nil, nil, nil)
      end

      def inspect_
        transmit("server.inspect_", "GET", "/v1/server/sending", nil, nil, nil)
      end
    end

    class Account < Resource
      def get
        transmit("account.get", "GET", "/v1/account", nil, nil, nil)
      end
    end

    class Methods < Resource
      def list(params = nil, **fields)
        transmit("methods_.list", "GET", "/v1/methods", nil, params, fields)
      end
    end

    class Ask < Resource
      def send(params = nil, **fields)
        transmit("ask.send", "POST", "/v1/ask", nil, params, fields)
      end
    end
  end

  class Client
    def emails
      @emails ||= Resources::Emails.new(self)
    end

    def broadcasts
      @broadcasts ||= Resources::Broadcasts.new(self)
    end

    def audiences
      @audiences ||= Resources::Audiences.new(self)
    end

    def templates
      @templates ||= Resources::Templates.new(self)
    end

    def automations
      @automations ||= Resources::Automations.new(self)
    end

    def runs
      @runs ||= Resources::Runs.new(self)
    end

    def events
      @events ||= Resources::Events.new(self)
    end

    def metrics
      @metrics ||= Resources::Metrics.new(self)
    end

    def domains
      @domains ||= Resources::Domains.new(self)
    end

    def api_keys
      @api_keys ||= Resources::ApiKeys.new(self)
    end

    def webhooks
      @webhooks ||= Resources::Webhooks.new(self)
    end

    def imports
      @imports ||= Resources::Imports.new(self)
    end

    def images
      @images ||= Resources::Images.new(self)
    end

    def billing
      @billing ||= Resources::Billing.new(self)
    end

    def contacts
      @contacts ||= Resources::Contacts.new(self)
    end

    def contact_properties
      @contact_properties ||= Resources::ContactProperties.new(self)
    end

    def topics
      @topics ||= Resources::Topics.new(self)
    end

    def suppressions
      @suppressions ||= Resources::Suppressions.new(self)
    end

    def inbound
      @inbound ||= Resources::Inbound.new(self)
    end

    def inboxes
      @inboxes ||= Resources::Inboxes.new(self)
    end

    def labels
      @labels ||= Resources::Labels.new(self)
    end

    def threads
      @threads ||= Resources::Threads.new(self)
    end

    def notes
      @notes ||= Resources::Notes.new(self)
    end

    def drafts
      @drafts ||= Resources::Drafts.new(self)
    end

    def logs
      @logs ||= Resources::Logs.new(self)
    end

    def workspace
      @workspace ||= Resources::Workspace.new(self)
    end

    def members
      @members ||= Resources::Members.new(self)
    end

    def server
      @server ||= Resources::Server.new(self)
    end

    def account
      @account ||= Resources::Account.new(self)
    end

    def methods_
      @methods_ ||= Resources::Methods.new(self)
    end

    def ask
      @ask ||= Resources::Ask.new(self)
    end
  end
end
