mod emails;
mod broadcasts;
mod audiences;
mod templates;
mod automations;
mod runs;
mod events;
mod metrics;
mod domains;
mod api_keys;
mod webhooks;
mod imports;
mod images;
mod billing;
mod contacts;
mod contact_properties;
mod topics;
mod suppressions;
mod inbound;
mod inboxes;
mod labels;
mod threads;
mod notes;
mod drafts;
mod logs;
mod workspace;
mod members;
mod server;
mod account;
mod methods;
mod ask;

pub use emails::Emails;
pub use broadcasts::Broadcasts;
pub use audiences::Audiences;
pub use templates::Templates;
pub use automations::Automations;
pub use runs::Runs;
pub use events::Events;
pub use metrics::Metrics;
pub use domains::Domains;
pub use api_keys::ApiKeys;
pub use webhooks::Webhooks;
pub use imports::Imports;
pub use images::Images;
pub use billing::Billing;
pub use contacts::Contacts;
pub use contact_properties::ContactProperties;
pub use topics::Topics;
pub use suppressions::Suppressions;
pub use inbound::Inbound;
pub use inboxes::Inboxes;
pub use labels::Labels;
pub use threads::Threads;
pub use notes::Notes;
pub use drafts::Drafts;
pub use logs::Logs;
pub use workspace::Workspace;
pub use members::Members;
pub use server::Server;
pub use account::Account;
pub use methods::Methods;
pub use ask::Ask;

use crate::client::Client;

impl Client {
    pub fn emails(&self) -> Emails<'_> {
        Emails::new(self)
    }

    pub fn broadcasts(&self) -> Broadcasts<'_> {
        Broadcasts::new(self)
    }

    pub fn audiences(&self) -> Audiences<'_> {
        Audiences::new(self)
    }

    pub fn templates(&self) -> Templates<'_> {
        Templates::new(self)
    }

    pub fn automations(&self) -> Automations<'_> {
        Automations::new(self)
    }

    pub fn runs(&self) -> Runs<'_> {
        Runs::new(self)
    }

    pub fn events(&self) -> Events<'_> {
        Events::new(self)
    }

    pub fn metrics(&self) -> Metrics<'_> {
        Metrics::new(self)
    }

    pub fn domains(&self) -> Domains<'_> {
        Domains::new(self)
    }

    pub fn api_keys(&self) -> ApiKeys<'_> {
        ApiKeys::new(self)
    }

    pub fn webhooks(&self) -> Webhooks<'_> {
        Webhooks::new(self)
    }

    pub fn imports(&self) -> Imports<'_> {
        Imports::new(self)
    }

    pub fn images(&self) -> Images<'_> {
        Images::new(self)
    }

    pub fn billing(&self) -> Billing<'_> {
        Billing::new(self)
    }

    pub fn contacts(&self) -> Contacts<'_> {
        Contacts::new(self)
    }

    pub fn contact_properties(&self) -> ContactProperties<'_> {
        ContactProperties::new(self)
    }

    pub fn topics(&self) -> Topics<'_> {
        Topics::new(self)
    }

    pub fn suppressions(&self) -> Suppressions<'_> {
        Suppressions::new(self)
    }

    pub fn inbound(&self) -> Inbound<'_> {
        Inbound::new(self)
    }

    pub fn inboxes(&self) -> Inboxes<'_> {
        Inboxes::new(self)
    }

    pub fn labels(&self) -> Labels<'_> {
        Labels::new(self)
    }

    pub fn threads(&self) -> Threads<'_> {
        Threads::new(self)
    }

    pub fn notes(&self) -> Notes<'_> {
        Notes::new(self)
    }

    pub fn drafts(&self) -> Drafts<'_> {
        Drafts::new(self)
    }

    pub fn logs(&self) -> Logs<'_> {
        Logs::new(self)
    }

    pub fn workspace(&self) -> Workspace<'_> {
        Workspace::new(self)
    }

    pub fn members(&self) -> Members<'_> {
        Members::new(self)
    }

    pub fn server(&self) -> Server<'_> {
        Server::new(self)
    }

    pub fn account(&self) -> Account<'_> {
        Account::new(self)
    }

    pub fn methods(&self) -> Methods<'_> {
        Methods::new(self)
    }

    pub fn ask(&self) -> Ask<'_> {
        Ask::new(self)
    }
}
