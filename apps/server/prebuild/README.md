# @open-send/server

The whole product on a server of your own: the dashboard, the API and its database in one
process. It sends with its own engine, which needs port 25 open both ways, or through the
hosted platform or OpenEmail with an API key of your account there. The installer adds the
engine (`@nextmail/engine`) beside this package. The command is `opensend-server`, and it needs [Bun](https://bun.sh) 1.3 or newer.

This is an early release: treat it as new. A server that sends with its own engine starts from an
address the large mailbox providers do not know yet, and has a reputation to earn.

## Install it

```bash
bun add @open-send/server
```

## Start it

Two settings are required. Make the secret once and never change it: it signs every session.

```bash
export SERVER_URL=https://mail.example.com
export AUTH_SECRET=$(openssl rand -hex 32)
bunx -p @open-send/server opensend-server start
```

## Set it up

A new server has no account, so its first page is the setup page, at `SERVER_URL/setup`. The
server writes that address to its output when it starts, with the setup code in it, and
`opensend-server owner` prints it again for as long as nobody owns the server.

1. Enter the setup code, or open the link that carries it.
2. Name your company, which names the first workspace, and make the account that owns the
   server: an email and a password.
3. Say how the server sends: with the engine on the server, or through the hosted platform or
   OpenEmail with an API key of your account there. The engine can be chosen once its package
   is installed beside this one, as the installer does.
   This can wait, and it is under Settings, Server afterwards.

The setup code keeps a stranger who finds the address first from taking the server. It works
until the server has its owner and never again. To choose it yourself, set `SERVER_SETUP_CODE`
before the first start. Nobody else can make an account until you invite them or open
sign-ups.

Without a browser, `opensend-server owner you@example.com` makes the same account and asks for
its password twice.

## Who gets in

- **Invite people** under Settings, Team. While the server sends no mail, copy the link beside
  the invitation and send it yourself: the person opens it, chooses a password and joins. A
  link works once and for seven days, sending the invitation again replaces it, and only the
  owner of the server is shown it. Someone who has an account already signs in and joins on the
  page of their invitations.
- **Open sign-ups** under Settings, Server, to let anybody make an account. A new person signs
  in with an emailed code, so the server has to send mail first (`MAIL_FROM`, below).
- **Limits** for every workspace are on the same page: emails and broadcast emails a month,
  contacts, domains and people. A change holds at once for every workspace on the server.
- **Passwords**: everyone changes their own on their profile page. For a forgotten one, the
  sign-in page emails a link that works once, for 30 minutes, as soon as the server sends its
  own mail (`MAIL_FROM`). Before that, run `password <email>` on the server.

## Commands

| Command | What it does |
| --- | --- |
| `start` | Starts the server and runs until it is stopped |
| `owner` | Says who owns the server. While nobody does, prints the setup page and the setup code |
| `owner <email>` | Makes the account that owns the server, with a password. For an account that exists, hands the server to it |
| `password <email>` | Gives an account a new password and signs it out everywhere |
| `two-factor <email>` | Turns two-factor authentication off for an account that lost its app and its backup codes, and signs it out everywhere |
| `setup --url <address>` | Writes the settings, the service and the proxy entry of a Linux server. `--setup-code <code>` sets a setup code of your own |
| `relay` | Runs the SMTP relay alone, with no database and no dashboard, in front of the API at `SERVER_SMTP_API_URL` |
| `version`, `help` | Show the version, or this list |

A password is asked for twice, or read from standard input with `--password-stdin`.

## Settings

| Variable | Default | What it is |
| --- | --- | --- |
| `SERVER_URL` | required | The address people open. Nothing after the host |
| `AUTH_SECRET` | required | At least 32 characters. Signs every session |
| `SERVER_HOST`, `SERVER_PORT` | `127.0.0.1`, `3000` | Where it listens. Put a proxy that does `https` in front |
| `SERVER_DATA_DIR` | `data` | The folder for the database, the files and the engine |
| `SERVER_SIGN_UPS` | `closed` | What a new server starts with: `open` lets anyone who reaches the address make an account. After the first start, change it under Settings, Server |
| `SERVER_PLAN_LIMITS` | none | The limits a new server starts with, as `name=number` pairs, such as `members=10, domains=5`. `transactional`, `marketing`, `contacts`, `domains` and `members` stop at their number, and `storage`, in bytes, stops uploads and received files once it is full (`storage_full`). `received` and `requests` are only counted. What is not named has no limit. After the first start, change them under Settings, Server |
| `SERVER_ENGINE` | `on` | `off` never starts the engine |
| `SERVER_TRUSTED_PROXIES` | none | Addresses or ranges, such as `172.16.0.0/12`, of a proxy that is not on the same machine. The server then reads the visitor's address from what that proxy forwards, so limits per address stay per visitor |
| `SERVER_PRIVATE_HOSTS` | `off` | A webhook, a picture to copy and a file of received mail are only fetched from or sent to public addresses, because anybody in a workspace may name one. `on` also lets them reach names inside your own network |
| `SERVER_SETUP_CODE` | made by the server | The code the setup page asks for, when you want to choose it: at least 12 letters or digits, with dashes, dots and underscores allowed between them |
| `NEXTMAIL_API_KEY` | none | A key for the hosted platform, for a server that is set up without the dashboard. With one, the engine is not started. A choice saved under Settings, Server replaces it |
| `OPENEMAIL_API_KEY` | none | An account API key of OpenEmail, for a server that sends through OpenEmail and is set up without the dashboard. It is read only where `NEXTMAIL_API_KEY` is not set, and the engine is not started with it. A choice saved under Settings, Server replaces it |
| `OPENEMAIL_API_URL` | `https://api.open.email` | The address of the OpenEmail API, for an OpenEmail deployment of your own. It has to be an `https` address |
| `PLATFORM_TENANCY` | `shared` | With a platform key, every workspace sends through the platform workspace the key belongs to, and a domain belongs to the workspace that added it first. The server makes a webhook for each workspace and a route for each domain there. The workspaces share one suppression list, one set of limits and one reputation. `own` gives each workspace a profile of its own inside that platform workspace, which needs a key that may also make profiles and keys |
| `MAIL_FROM` | none | The address sign-in codes and invitations are sent from. Add its domain in the dashboard and verify it first: the server's own mail leaves through that workspace |
| `SUPPORT_EMAIL` | none | Your own support address. A reply to the server's own mail goes there |
| `FORWARDING_DOMAIN` | none | A domain of one of your workspaces that receives, such as `in.example.com`. An inbox that gets its mail by forwarding is given an address there, in every workspace. Without it, a workspace needs a domain of its own that receives. Set it once: an address keeps the domain it was made with |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | none | The two keys of a Cloudflare Turnstile widget made for your address. With both set, asking for a sign-in code needs a passed check |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | none | Signing in with Google |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | none | Signing in with GitHub |
| `OPEN_ROUTER_API_KEY`, `AI_CHAT_MODEL` | none | The assistant, the AI step of automations, the agent of an inbox and writing with AI, through OpenRouter, and the model they use |
| `SERVER_SMTP_PORT`, `SERVER_SMTP_HOST` | none, `0.0.0.0` | A port that takes mail over SMTP with TLS from the first byte, such as 465, and where it listens. Setting the port turns SMTP on |
| `SERVER_SMTP_CERT`, `SERVER_SMTP_KEY` | none | The certificate and its key for that port, as PEM files. The server does not start while it cannot read them, and it takes a renewed one within the hour |
| `SERVER_SMTP_PLAIN_PORT`, `SERVER_SMTP_PLAIN_HOST` | none, `127.0.0.1` | A port without TLS, for a program on the same machine or a proxy in front that ends TLS. It takes a sign-in only from the machine and from `SERVER_TRUSTED_PROXIES` |

Once the owner has changed sign-ups, the limits or how the server sends in the dashboard, the
dashboard holds them. A settings file that still says something else is named in the log at
every start (`settings_overruled`).

## How it sends

Under Settings, Server the owner gives an API key of the hosted platform, or an account API key
of OpenEmail. The server asks the service whether the key is good before it keeps it, keeps it
sealed and never shows it again. The change holds at once, with no restart. The engine on the
server is the third way to send, and it takes no key: it can be chosen once its package is
installed beside this one, and is greyed out until then.
Cloudflare Email is listed there as coming soon, and cannot be chosen yet.

Choose before you add a domain. A domain is registered with one way of sending and has DNS
records of its own, so the way can change only while the server has no domain. Where the
workspaces of a server share one key or one account, a domain belongs to the workspace that
added it first.

Both services report what became of an email, and hand over the mail that arrives, at
`SERVER_URL`, so that address has to be a public `https` one.

| | The hosted platform | OpenEmail |
| --- | --- | --- |
| The key | An API key of your account | An account API key with no limits (`oek_...`) |
| How much it sends | What your plan there allows | What one mailbox may send, for each domain. It suits a server that sends little |
| Opens and clicks | Counted | Not counted |
| Scheduled emails | Kept at the platform | Kept on this server |
| Mail that arrives | Comes to this server once the records of the domain are published | A domain this server adds only sends. Only a domain that already receives at OpenEmail brings mail here |
| Suppression list | The platform's | The do-not-send list of the account, and the addresses that complained |

The self-hosting page of the docs has the steps and every difference of each way.

Every setting of the engine is passed on to it by its own name, such as `ENGINE_HOSTNAME` (the
mail host name, which is the host of `SERVER_URL` unless you say otherwise), `ENGINE_TLS_CERT`
and `ENGINE_TLS_KEY`. The engine's README lists them. The engine needs the full host name of
the server, so a server on `localhost` does not start with it: set `SERVER_ENGINE=off` there
and send through a key.

## Send over SMTP

A program that speaks only SMTP can send through the server. Each message becomes one email of
the API, sent with the API key the program signs in with, so the scopes of the key, the plan and
the sandbox of a test key hold as they do for the API.

```bash
export SERVER_SMTP_PORT=465
export SERVER_SMTP_CERT=/var/lib/opensend/tls/cert.pem
export SERVER_SMTP_KEY=/var/lib/opensend/tls/key.pem
```

Connect to the server's name on that port, with TLS from the first byte (some programs call it
SSL), the user name `opensend` and an API key of the workspace as the password. STARTTLS is not
offered. Two headers of a message are instructions and are taken off it: `OpenSend-Idempotency-Key`
makes a repeat send nothing, and `OpenSend-Topic-Id` sends the email on a topic. The reply to a
message names the id of the email.

On a server `install.sh` set up, the files above are the copy of the certificate the engine
reads, and its settings file already names them, so only `SERVER_SMTP_PORT=465` needs adding
there. With `install-docker.sh`, add `SMTP_PORT=465` to `/opt/opensend/.env` and run
`opensend-server start`. Open the port, and set it only once that copy exists: the server does
not start without it. Our hosted service does not offer SMTP yet.

## What the server around it needs

- A proxy in front that serves `SERVER_URL` over `https` and forwards to the port above.
- The DNS records the dashboard lists for each domain you add.
- For the engine: port 25 open in both directions, and a `PTR` record that names the server for
  its address. Many hosting companies block port 25 by default: some open it when you ask, some
  only after a first paid invoice, and some name no way to open it. Read the rule of your host
  before you rent the server.
- A backup of the data folder and of `AUTH_SECRET`, together.

## With Docker

The image `ghcr.io/opensendhq/opensend` holds this same server, for `amd64` and `arm64`, tagged
with its version and `latest`. It listens on port 3000 (or on `PORT`, when a platform gives one),
keeps everything in `/data`, makes its secret there at the first start, and runs as uid 1000.

On a new Linux server, as root, with a name that already points at it, `install-docker.sh` installs
Docker when it is missing, writes the server and Caddy for `https` to `/opt/opensend`, starts them
and ends with the setup page and its code. Run it again to upgrade: it keeps your settings, writes
`compose.yaml` anew and, when you had changed that file, keeps the one before as
`compose.yaml.old`. Changes of your own belong in `compose.override.yaml` beside it.
`opensend-server upgrade` leaves `compose.yaml` alone and says which lines of the new version it
lacks. The same script is served at `https://opensend.sh/install.sh`, so
`curl -fsSL https://opensend.sh/install.sh | sudo bash` runs it and asks for the name.

```bash
sudo bash install-docker.sh mail.example.com
opensend-server status
opensend-server logs
opensend-server upgrade
opensend-server password someone@example.com
```

`compose.yaml` is the group it writes, for Docker Compose by hand: set `SERVER_NAME` in a `.env`
file beside it, then run `docker compose up -d`. The same file takes `SETUP_CODE`, `SMTP_PORT`,
`OPENSEND_VERSION`, `NEXTMAIL_API_KEY`, `OPENEMAIL_API_KEY`, `MAIL_FROM`, `SUPPORT_EMAIL`,
`FORWARDING_DOMAIN`, the Google, GitHub, OpenRouter and Turnstile values, `SERVER_SIGN_UPS`,
`SERVER_PLAN_LIMITS` and `SERVER_PRIVATE_HOSTS`.

On Coolify, create a Docker Compose Empty service and paste `coolify.yaml`. Coolify gives it an
address and its certificate, and the setup code is the `SERVICE_PASSWORD_SETUPCODE` value among
the service's variables.

On any other platform that runs a container, give it the image, port 3000, a volume that lasts
on `/data`, and `SERVER_URL` set to the address it serves. Behind its proxy, also set
`SERVER_TRUSTED_PROXIES` to the proxy's range, such as `10.0.0.0/8,172.16.0.0/12,192.168.0.0/16`,
so that limits stay per visitor.

```bash
docker run -d --name opensend -p 127.0.0.1:3000:3000 -v opensend-data:/data \
  -e SERVER_URL=https://mail.example.com ghcr.io/opensendhq/opensend
```

That opens port 3000 to this machine alone, for a proxy on it that serves the address over `https`.
Without the `127.0.0.1` Docker would open it to everybody, whatever the firewall of the machine
says.

The image carries the engine, so it sends on its own once port 25 is open, or through the hosted
platform or OpenEmail with a key.
`install-docker.sh`, `cloud-init-docker.sh`, `compose.yaml` and `coolify.yaml` are in this package
and in the repository under `apps/server/deploy`.

## On a Linux server, without Docker

On a new Debian or Ubuntu server, as root, with a name that already points at it. `install.sh`
and `cloud-init.sh` are in this package and in the repository under `apps/server/deploy`:

```bash
./install.sh https://mail.example.com
```

It installs Caddy for `https` and Bun, makes a user and the folders, installs the server into
`/opt/opensend`, writes the settings with a new secret to `/etc/opensend/server.env`, adds a
systemd service that runs as its own user and may use port 25, copies Caddy's certificate to
where SMTP and the engine read it, starts everything and ends with the address of the setup
page and its code. After that:

```bash
opensend-server status
opensend-server logs
opensend-server restart
opensend-server upgrade
opensend-server password someone@example.com
```

`upgrade` installs the newest version of the server, and the version of the engine that server
asks for when the engine is installed, writes the service files of that version and restarts.
A server installed this way at 0.2 upgrades within 0.2 only: run
`bun add @open-send/server@latest` once in `/opt/opensend`, then `opensend-server upgrade`. Running `install.sh` again does no harm: it keeps your settings.

This part has run on test servers of our own, with Ubuntu 24.04 and Debian 12. Read `install.sh`
before you trust it.

## On a cloud server, at its first boot

`cloud-init.sh` is the same installer with your address on its third line and a setup code of
your own on its fourth, so it takes no arguments, and `cloud-init-docker.sh` is the same for the
installer with Docker. Change the address, write a code of at least 12 letters or digits that
only you know, then give the file to your host as user data. It runs once, as root, when the
server starts for the first time:

```bash
hcloud server create --name mail --type <type> --image <image> --ssh-key <key> --user-data-from-file cloud-init.sh
doctl compute droplet create mail --image <image> --size <size> --ssh-keys <key> --user-data-file cloud-init.sh
```

Then point the name at the server, open it, and set it up with your code. Nothing needs a
terminal. With the fourth line left empty the server makes a code itself, and this prints the
setup page with it:

```bash
ssh root@<server> opensend-server owner
```

What happened at the first boot is in `/var/log/cloud-init-output.log`. The server needs an IPv4
address, because the runtime is downloaded from a host that has no IPv6.

## Upgrading

Install the new version and start again, which is what `upgrade` does. The
database is brought up to date at every start, and a start never removes anything.
