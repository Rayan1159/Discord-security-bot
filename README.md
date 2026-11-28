# securitybot

A Discord verification bot that makes new members prove they're human before they get access to your server. No third-party captcha services — it runs its own little web server where members solve a captcha in their browser.

## What it does

- New members automatically get a `verification` role that hides the rest of the server from them
- Members run `/verify` and get a private link (valid for 10 minutes)
- The link opens a verification page with a randomly generated SVG captcha, plus a small proof-of-work puzzle that runs in the background to slow down bots
- Brand new Discord accounts (younger than 7 days) get rejected
- Optional VPN/proxy detection using [proxycheck.io](https://proxycheck.io) — free up to 100 lookups a day without an API key
- On success the `verification` role is removed, which is what actually unlocks the rest of the server

## Commands

| Command | Who | What it does |
|---|---|---|
| `/setup` | Admins | Creates the verified role + verify channel and locks down all existing channels so only verified members can see them |
| `/verify` | Everyone | Starts verification (only works in the verify channel) |
| `/secure auto-mode:true/false` | Admins | When auto mode is on, newly created channels get the same permissions applied automatically |

## Setup

You need Node.js and a Discord application with a bot token (enable the **Server Members** intent in the developer portal).

```bash
npm install
cp .env.example .env   # fill in your values
npm run dev            # development with hot reload
```

For production:

```bash
npm run build
npm start
```

### Environment variables

| Variable | Description |
|---|---|
| `DISCORD_TOKEN` | Your bot token |
| `EXPRESS_PORT` | Port for the verification web server (default `3000`) |
| `BASE_URL` | Public URL used in `/verify` links, e.g. `https://verify.example.com` |
| `TRUST_PROXY` | Set to `true` (or a subnet list) when behind a reverse proxy, so VPN detection sees real client IPs |
| `DB_STORAGE` | Where the SQLite database lives (default `./db.sqlite`) |
| `VPN_DETECTION` | Set to `false` to skip VPN/proxy checks |
| `PROXYCHECK_API_KEY` | Optional — raises the proxycheck.io daily limit from 100 to 1000 |
| `ENVIRONMENT` | `dev` uses SQLite, `prod` uses MySQL |
| `DB_NAME` | MySQL database name (only used when `ENVIRONMENT=prod`) |
| `DB_USER` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `DB_HOST` | MySQL host |

### First run in a server

1. Invite the bot with the `applications.commands` scope and permissions to manage roles and channels
2. Run `/setup` — this creates the verified role and the verify channel, and hides everything else from unverified members
3. Optionally run `/secure auto-mode:true` so channels you create later are locked down too
4. Tell your members to run `/verify` in the verify channel

## How verification works

1. `/verify` creates a one-time session token and DMs the user a link like `https://your-domain/verify/<token>`
2. The page checks the account's age (from the Discord snowflake, no API call needed) and the visitor's IP against proxycheck.io
3. The user solves the SVG captcha while their browser crunches a small proof-of-work challenge
4. If everything passes, the bot removes the verification role and they're in

Everything is stored in a local SQLite database via Sequelize — verified users, per-guild settings, and whether auto mode is on.

## Stack

TypeScript, [discord.js](https://discord.js.org) v14 with the [Sapphire framework](https://www.sapphirejs.dev), Express + EJS + Tailwind for the verification page, Sequelize + SQLite for storage.
