using OpenSend.Resources;

namespace OpenSend;

public sealed partial class OpenSendClient
{
    public Emails Emails { get; private set; } = null!;

    public Broadcasts Broadcasts { get; private set; } = null!;

    public Audiences Audiences { get; private set; } = null!;

    public Templates Templates { get; private set; } = null!;

    public Automations Automations { get; private set; } = null!;

    public Runs Runs { get; private set; } = null!;

    public Events Events { get; private set; } = null!;

    public Metrics Metrics { get; private set; } = null!;

    public Domains Domains { get; private set; } = null!;

    public ApiKeys ApiKeys { get; private set; } = null!;

    public Webhooks Webhooks { get; private set; } = null!;

    public Imports Imports { get; private set; } = null!;

    public Images Images { get; private set; } = null!;

    public Billing Billing { get; private set; } = null!;

    public Contacts Contacts { get; private set; } = null!;

    public ContactProperties ContactProperties { get; private set; } = null!;

    public Topics Topics { get; private set; } = null!;

    public Suppressions Suppressions { get; private set; } = null!;

    public Inbound Inbound { get; private set; } = null!;

    public Inboxes Inboxes { get; private set; } = null!;

    public Labels Labels { get; private set; } = null!;

    public Threads Threads { get; private set; } = null!;

    public Notes Notes { get; private set; } = null!;

    public Drafts Drafts { get; private set; } = null!;

    public Logs Logs { get; private set; } = null!;

    public Workspace Workspace { get; private set; } = null!;

    public Members Members { get; private set; } = null!;

    public Server Server { get; private set; } = null!;

    public Account Account { get; private set; } = null!;

    public Methods Methods { get; private set; } = null!;

    public Ask Ask { get; private set; } = null!;

    private void Attach()
    {
        Emails = new Emails(this);
        Broadcasts = new Broadcasts(this);
        Audiences = new Audiences(this);
        Templates = new Templates(this);
        Automations = new Automations(this);
        Runs = new Runs(this);
        Events = new Events(this);
        Metrics = new Metrics(this);
        Domains = new Domains(this);
        ApiKeys = new ApiKeys(this);
        Webhooks = new Webhooks(this);
        Imports = new Imports(this);
        Images = new Images(this);
        Billing = new Billing(this);
        Contacts = new Contacts(this);
        ContactProperties = new ContactProperties(this);
        Topics = new Topics(this);
        Suppressions = new Suppressions(this);
        Inbound = new Inbound(this);
        Inboxes = new Inboxes(this);
        Labels = new Labels(this);
        Threads = new Threads(this);
        Notes = new Notes(this);
        Drafts = new Drafts(this);
        Logs = new Logs(this);
        Workspace = new Workspace(this);
        Members = new Members(this);
        Server = new Server(this);
        Account = new Account(this);
        Methods = new Methods(this);
        Ask = new Ask(this);
    }
}
