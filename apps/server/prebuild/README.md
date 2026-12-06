# @open-send/server

The whole product on a server of your own: the dashboard, the API and its database in one
process, with the sending engine underneath. The command is `opensend-server`, and it needs
[Bun](https://bun.sh) 1.3 or newer.

This is a first release, and it has not yet run on a server that exchanges mail with the large
mailbox providers. Treat it as new.

## Install it

```bash
bun add @open-send/server @nextmail/engine
```

The second package is the engine that signs and delivers the mail. Leave it out if you send
through the hosted platform with a key of your own (`NEXTMAIL_API_KEY`).

## Start it

Two settings are required. Make the secret once and never change it: it signs every session.

```bash
export SERVER_URL=https://mail.example.com
export AUTH_SECRET=$(openssl rand -hex 32)
bunx -p @open-send/server opensend-server owner you@example.com
bunx -p @open-send/server opensend-server start
```

`owner` asks for a password twice and makes the first account, which owns the server. Open
`SERVER_URL` and sign in with that address and password. Nobody else can make an account until
you invite them or open sign-ups.

## Who gets in

- **Invite people** under Settings, Team. While the server sends no mail, copy the link beside
  the invitation and send it yourself: the person opens it, chooses a password and joins. A
  link works once and for seven days, sending the invitation again replaces it, and only the
  owner of the server is shown it.
- **Open sign-ups** under Settings, Server, to let anybody make an account. A new person signs
  in with an emailed code, so the server has to send mail first (`MAIL_FROM`, below).
- **Limits** for every workspace are on the same page: emails and broadcast emails a month,
  contacts, domains and people. A change holds at once for every workspace on the server.
- **Passwords**: everyone changes their own on their profile page. For a forgotten one, run
  `password <email>` on the server.

## Commands

| Command | What it does |
| --- | --- |
| `start` | Starts the server and runs until it is stopped |
| `owner` | Says who owns the server |
| `owner <email>` | Makes the account that owns the server, with a password. For an account that exists, hands the server to it |
| `password <email>` | Gives an account a new password and signs it out everywhere |
| `setup --url <address>` | Writes the settings, the service and the proxy entry of a Linux server |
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
| `SERVER_PLAN_LIMITS` | none | The limits a new server starts with, as `name=number` pairs, such as `members=10, domains=5`. `transactional`, `marketing`, `contacts`, `domains` and `members` stop at their number. `received`, `requests` and `storage` are only shown. What is not named has no limit. After the first start, change them under Settings, Server |
| `SERVER_ENGINE` | `on` | `off` never starts the engine |
| `NEXTMAIL_API_KEY` | none | A key for the hosted platform. With one, the engine is not started |
| `MAIL_FROM` | none | The address sign-in codes and invitations are sent from. Add its domain in the dashboard and verify it first: the server's own mail leaves through that workspace |
| `SUPPORT_EMAIL` | none | Your own support address. A reply to the server's own mail goes there, and so does what a visitor writes in the contact form of the site. Without it the form says it is not connected |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | none | The two keys of a Cloudflare Turnstile widget made for your address. With both set, asking for a sign-in code needs a passed check |

Once the owner has changed sign-ups or the limits in the dashboard, the dashboard holds them.
A settings file that still says something else is named in the log at every start
(`settings_overruled`).

Every setting of the engine is passed on to it by its own name, such as `ENGINE_HOSTNAME` (the
mail host name, which is the host of `SERVER_URL` unless you say otherwise), `ENGINE_TLS_CERT`
and `ENGINE_TLS_KEY`. The engine's README lists them.

## What the server around it needs

- A proxy in front that serves `SERVER_URL` over `https` and forwards to the port above.
- Port 25 open both ways, a fixed address with a `PTR` record, and the DNS records the dashboard
  lists for each domain you add. Most cloud providers block outgoing port 25 on new accounts and
  open it on request.
- A backup of the data folder and of `AUTH_SECRET`, together.

## On a Linux server

On a new Debian or Ubuntu server, as root, with a name that already points at it. `install.sh`
and `cloud-init.sh` are in this package and in the repository under `apps/server/deploy`:

```bash
./install.sh https://mail.example.com you@example.com
```

It installs Caddy for `https` and Bun, makes a user and the folders, installs the two packages
into `/opt/opensend`, writes the settings with a new secret to `/etc/opensend/server.env`,
adds a systemd service that runs as its own user and may use port 25, copies Caddy's certificate
to where the engine reads it, asks for your password and starts everything. After that:

```bash
opensend-server status
opensend-server logs
opensend-server restart
opensend-server upgrade
opensend-server password someone@example.com
```

`upgrade` installs the newest version of both packages, writes the service files of that
version and restarts. Running `install.sh` again does no harm: it keeps your settings.

This part has run on test servers of our own, with Ubuntu 24.04 and Debian 12, and never yet
on a server that faces the internet. Read `install.sh` before you trust it.

## On a cloud server, at its first boot

`cloud-init.sh` is the same installer with your address on its third line, so it takes no
arguments. Change that line, then give the file to your host as user data. It runs once, as
root, when the server starts for the first time:

```bash
hcloud server create --name mail --type <type> --image <image> --ssh-key <key> --user-data-from-file cloud-init.sh
doctl compute droplet create mail --image <image> --size <size> --ssh-keys <key> --user-data-file cloud-init.sh
```

Then point the name at the server and make the account that owns it. A first boot cannot ask
for a password, so that one step needs a terminal:

```bash
ssh -t root@<server> opensend-server owner you@example.com
```

What happened at the first boot is in `/var/log/cloud-init-output.log`. The server needs an IPv4
address, because the runtime is downloaded from a host that has no IPv6.

## Upgrading

Install the new version of both packages and start again, which is what `upgrade` does. The
database is brought up to date at every start, and a start never removes anything.
