package sh.opensend;

import sh.opensend.resources.Account;
import sh.opensend.resources.ApiKeys;
import sh.opensend.resources.Ask;
import sh.opensend.resources.Audiences;
import sh.opensend.resources.Automations;
import sh.opensend.resources.Billing;
import sh.opensend.resources.Broadcasts;
import sh.opensend.resources.ContactProperties;
import sh.opensend.resources.Contacts;
import sh.opensend.resources.Domains;
import sh.opensend.resources.Drafts;
import sh.opensend.resources.Emails;
import sh.opensend.resources.Events;
import sh.opensend.resources.Images;
import sh.opensend.resources.Imports;
import sh.opensend.resources.Inbound;
import sh.opensend.resources.Inboxes;
import sh.opensend.resources.Labels;
import sh.opensend.resources.Logs;
import sh.opensend.resources.Members;
import sh.opensend.resources.Methods;
import sh.opensend.resources.Metrics;
import sh.opensend.resources.Notes;
import sh.opensend.resources.Runs;
import sh.opensend.resources.Server;
import sh.opensend.resources.Suppressions;
import sh.opensend.resources.Templates;
import sh.opensend.resources.Threads;
import sh.opensend.resources.Topics;
import sh.opensend.resources.Webhooks;
import sh.opensend.resources.Workspace;

public abstract class ClientResources {
    private Emails emails;
    private Broadcasts broadcasts;
    private Audiences audiences;
    private Templates templates;
    private Automations automations;
    private Runs runs;
    private Events events;
    private Metrics metrics;
    private Domains domains;
    private ApiKeys apiKeys;
    private Webhooks webhooks;
    private Imports imports;
    private Images images;
    private Billing billing;
    private Contacts contacts;
    private ContactProperties contactProperties;
    private Topics topics;
    private Suppressions suppressions;
    private Inbound inbound;
    private Inboxes inboxes;
    private Labels labels;
    private Threads threads;
    private Notes notes;
    private Drafts drafts;
    private Logs logs;
    private Workspace workspace;
    private Members members;
    private Server server;
    private Account account;
    private Methods methods;
    private Ask ask;

    ClientResources() {
    }

    final void bind(Sender sender) {
        emails = new Emails(sender);
        broadcasts = new Broadcasts(sender);
        audiences = new Audiences(sender);
        templates = new Templates(sender);
        automations = new Automations(sender);
        runs = new Runs(sender);
        events = new Events(sender);
        metrics = new Metrics(sender);
        domains = new Domains(sender);
        apiKeys = new ApiKeys(sender);
        webhooks = new Webhooks(sender);
        imports = new Imports(sender);
        images = new Images(sender);
        billing = new Billing(sender);
        contacts = new Contacts(sender);
        contactProperties = new ContactProperties(sender);
        topics = new Topics(sender);
        suppressions = new Suppressions(sender);
        inbound = new Inbound(sender);
        inboxes = new Inboxes(sender);
        labels = new Labels(sender);
        threads = new Threads(sender);
        notes = new Notes(sender);
        drafts = new Drafts(sender);
        logs = new Logs(sender);
        workspace = new Workspace(sender);
        members = new Members(sender);
        server = new Server(sender);
        account = new Account(sender);
        methods = new Methods(sender);
        ask = new Ask(sender);
    }

    public final Emails emails() {
        return emails;
    }

    public final Broadcasts broadcasts() {
        return broadcasts;
    }

    public final Audiences audiences() {
        return audiences;
    }

    public final Templates templates() {
        return templates;
    }

    public final Automations automations() {
        return automations;
    }

    public final Runs runs() {
        return runs;
    }

    public final Events events() {
        return events;
    }

    public final Metrics metrics() {
        return metrics;
    }

    public final Domains domains() {
        return domains;
    }

    public final ApiKeys apiKeys() {
        return apiKeys;
    }

    public final Webhooks webhooks() {
        return webhooks;
    }

    public final Imports imports() {
        return imports;
    }

    public final Images images() {
        return images;
    }

    public final Billing billing() {
        return billing;
    }

    public final Contacts contacts() {
        return contacts;
    }

    public final ContactProperties contactProperties() {
        return contactProperties;
    }

    public final Topics topics() {
        return topics;
    }

    public final Suppressions suppressions() {
        return suppressions;
    }

    public final Inbound inbound() {
        return inbound;
    }

    public final Inboxes inboxes() {
        return inboxes;
    }

    public final Labels labels() {
        return labels;
    }

    public final Threads threads() {
        return threads;
    }

    public final Notes notes() {
        return notes;
    }

    public final Drafts drafts() {
        return drafts;
    }

    public final Logs logs() {
        return logs;
    }

    public final Workspace workspace() {
        return workspace;
    }

    public final Members members() {
        return members;
    }

    public final Server server() {
        return server;
    }

    public final Account account() {
        return account;
    }

    public final Methods methods() {
        return methods;
    }

    public final Ask ask() {
        return ask;
    }
}
