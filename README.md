<div align="center">

<img src="docs/assets/wisefunnel-mark.png" width="72" alt="WiseFunnel">

# WiseFunnel Agent

### Your marketing agency, on autopilot.

**Open source and free. It runs inside Claude Code, Codex or Cursor, or you can run it all from a Claude chat with the WiseFunnel connector.**

It finds the local businesses that need you, reaches out by email, text and AI call, books the meeting,<br>
builds the website that wins them, and shows what every client is worth. It sells more services to the same client later.

[![CI](https://github.com/lecfmpp/wisefunnel-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/lecfmpp/wisefunnel-agent/actions/workflows/ci.yml)
[![Runs on](https://img.shields.io/badge/runs%20on-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Cursor-FF6A13)](#two-ways-to-run-it)
[![Claude connector](https://img.shields.io/badge/Claude-connector-0F1513)](#the-claude-connector-step-by-step)
[![Dependencies](https://img.shields.io/badge/dependencies-0-0F1513)](package.json)
[![License](https://img.shields.io/badge/license-MIT-3DA639)](LICENSE)

[Quick start](#quick-start) · [Video](#watch-the-walkthrough) · [Two ways](#two-ways-to-run-it) · [Money](#costs-you-about-1-sells-for-1500) · [Connector](#the-claude-connector-step-by-step) · [Skills](#the-skills) · [Compare](#how-it-compares) · [Docs](#documentation)

</div>

---

**WiseFunnel Agent is an open-source AI marketing agency for selling to local businesses.** It has 12 plain-Markdown skills that teach your AI agent the trade, and `wf`, a command line with zero dependencies. `wf` keeps your pipeline, scores businesses, runs sequences of emails, texts and AI calls, builds demo sites and adds up what every deal is worth. It is MIT-licensed, local-first, and made by the team behind [WiseFunnel](https://wisefunnel.io).

A local business rarely needs only one thing. Their website is weak, they have 14 Google reviews, nobody can find them on Maps, and they have never run an ad. **The website is how you get in the door,** because it is the service that needs creating and the one worth the most. The same client can then buy Google Ads, review growth, local SEO and social media from you every month.

---

## Quick start

**With your agent.** Paste this into Claude Code, Codex, Cursor or any agent with a terminal:

```text
Install WiseFunnel Agent by running: npm install -g github:lecfmpp/wisefunnel-agent
Then run "wf skills install" (add "--host codex" if you are Codex),
then start the wf-quick-start skill and set up my agency.
Ask me one question at a time.
```

**As a Claude Code plugin:**

```text
/plugin marketplace add lecfmpp/wisefunnel-agent
/plugin install wisefunnel-agent@wisefunnel-agent
/wf-start
```

**In Claude chat (claude.ai or Claude Desktop):** add the WiseFunnel connector. Go to Settings → Connectors → Add custom connector and use the URL `https://wisefunnel.io/api/mcp`. [What that looks like ↓](#the-claude-connector-step-by-step)

<details>
<summary>Or install it yourself</summary>

```sh
npm install -g github:lecfmpp/wisefunnel-agent
wf skills install                 # --host codex | cursor | gemini, or --dir <folder>
wf init --agency "Northlight Marketing" --name "Sam" --email "sam@example.com" --booking "https://cal.com/sam"
wf status
```

Node 18 or newer is the only requirement. No Docker, no database, no account. Full guide: [docs/getting-started.md](docs/getting-started.md).

</details>

### Watch the walkthrough

<div align="center">

[![A one-minute walkthrough in split screen: on the left you ask Claude, on the right the WiseFunnel dashboard follows along. Find businesses, build their sites, email, text and AI calls, replies and meetings, cost vs price, more services per client, and the open-source version](docs/assets/demo.gif)](docs/assets/walkthrough.mp4)

**[▶ Watch the full walkthrough (66 s, with sound)](docs/assets/walkthrough.mp4)**

</div>

---

## Two ways to run it

| | **Open source, on your computer** | **WiseFunnel connector, in Claude chat** |
|---|---|---|
| Where | Claude Code, Codex, Cursor, Gemini CLI or any agent with a shell | claude.ai and Claude Desktop |
| What you install | `wf` + the skills in this repo | Nothing. Add one connector URL |
| Finding businesses | Your Google Places key, web search, or your CSV | Google Maps search, website checks and owner emails in one step |
| Email · text · AI calls | Your own Resend, Twilio and ElevenLabs keys, or your own mailbox and phone | Built in: mailboxes, texts, four AI callers |
| Sites | One-file demo sites you host anywhere | Hosted sites from niche templates |
| Pipeline | `~/WiseFunnel/pipeline.json` + a dashboard file | The WiseFunnel app, shared with your team |
| Price | $0. You pay your own providers per use | Plan with credits; every paid step shows an estimate first |

Both follow the same playbook: find → reach out → book → build → close → grow. You can start with the free version and move to the connector later.

---

## Costs you about $1. Sells for $1,500.

`wf costs` adds up what each step costs you. `wf services` holds what you charge. The example below uses a full sequence for one business.

| What it does for one business | Cost to you |
|---|---|
| Website check · owner contact · demo site | $0.15 · $0.12 · $0.25 |
| 3 emails · 1 text · 2 AI calls | $0.03 · $0.02 · $0.50 |
| **Total** | **≈ $1.07** |

| What you sell (example prices, set yours) | Setup | Monthly |
|---|---:|---:|
| Website | $1,500 | $99 |
| Google Ads management | | $500 |
| Google review growth | | $199 |
| Local SEO | | $300 |
| Social media | | $400 |

**One client, many services.** `wf offer <id> --suggest` reads each business's gaps (weak site, few reviews, Google can't read them) and lines up the services that fix them. `wf won` closes one and lists what else to offer. The cost numbers come from WiseFunnel's credit table; your own provider bills may differ, so set yours with `wf costs set`.

---

## The pipeline: what every client is worth

This is the real WiseFunnel app. Business names are blurred because they are real prospects.

<div align="center"><img src="docs/assets/app-pipeline.jpg" alt="The WiseFunnel app's My pipeline board: open deals, revenue from contracts, overdue follow-ups, won clients, and a board from New to Lost with setup + monthly prices on every card"></div>

`wf dashboard` writes the same board for the open-source version: open deals, recurring revenue, setup fees won, a weighted forecast, what you spent to get there, and every client's services.

<div align="center"><img src="docs/assets/dashboard.png" alt="wf dashboard with sample data: the same board layout, built from your local pipeline file" width="88%"><br><sub>Sample data</sub></div>

---

## The Claude connector, step by step

Ask in plain words. WiseFunnel answers with a card that shows each step it will take or has taken. Anything that costs credits starts with an estimate and **waits for your OK**. These are real screenshots from Claude.

<div align="center"><img src="docs/assets/app-claude-estimate.jpg" alt="Claude chat: 'Use WiseFunnel to find 20 roofers in Kitchener…' and the WiseFunnel card: cost estimate up to 710 credits ($7.10), steps for business search, website checks, owner emails, email and phone checks, then Waiting for your OK"></div>

<div align="center"><img src="docs/assets/app-claude-templates.jpg" alt="Claude chat: 'Show me the WiseFunnel website templates' and the card listing the website templates with their cost"></div>

| Ask Claude | What happens |
|---|---|
| "Find 20 roofers in Kitchener and their emails" | Estimate card, then search, website checks and owner emails saved to your Pipeline |
| "Build them a site" | One hosted site per business from the right niche template |
| "Show me the messages, then send" | The exact emails and texts, then the send |
| "Have the AI caller ring the ones with no email" | Leo, Maya, Marcus or Claire call, qualify and log the outcome |
| "Put them in a sequence starting Monday" | Email, text and call steps that stop on reply |
| "Move Sample Barbershop to Won" | Pipeline updated, client created |

---

## How it works

```text
 find ──► score fit ──► reach out ──────────────► reply ──► meeting ──► build site ──► won ──► more services
 wf find   wf fit       day 0 email · day 1 AI call   wf reply   wf meeting   wf build      wf won   wf offer
 wf import wf audit     day 2 text · day 5 email      stops the  calendar     a demo made   MRR      Google Ads,
                        day 8 AI call · day 12 email  sequence   file         for them               reviews, SEO
                        └─ wf enroll · wf run ─┘
```

1. **Say who you sell to:** `wf icp set --niches "roofer, plumber" --cities "Kitchener"`. Each business gets a fit score from 0 to 100.
2. **Find them** with `wf find` (Google Places), your agent's web search, or a CSV. It never invents a business.
3. **Score them.** `wf audit` checks the website and `wf fit` ranks who to approach first.
4. **Reach out on autopilot.** `wf enroll` puts them in a sequence and `wf run` handles what is due: an email, an AI call that says it is an AI, a text, more emails. It stops the moment they answer.
5. **Book the meeting.** `wf reply` and `wf meeting` record the answer, stop the sequence and write a calendar file.
6. **Build the site to impress them.** `wf build` makes a one-file site from their real details, and you show it in the meeting.
7. **Close, then grow.** `wf won` records the client. `wf offer` lines up Google Ads, reviews and SEO for the same client. `wf dashboard` shows it all.

### Autopilot, with brakes

Autopilot is **off** by default. `wf run` drafts every message and it waits in `wf outbox` for your yes. You turn it on with `wf autopilot on --accept-responsibility`. Even then, it:

- Checks every message for an opt-out line, a signature, leftover placeholders and promises.
- Sends only within working hours and daily limits per channel.
- Never contacts anyone on the do-not-contact list.
- Stops a sequence the moment the business replies.
- Opens every AI call by saying it is an AI assistant and who it is calling for.

---

## Just ask

- *"Find 20 roofers in Hamilton with no website or a weak one, and rank them."*
- *"Put the top 10 in the default sequence and show me what goes out today."*
- *"Sample Med Spa said Tuesday at 10 works. Book it and get the site ready."*
- *"We closed Sample Barbershop for the website. What else should I offer them?"*
- *"How much is my pipeline worth, and how much did I spend to build it?"*
- *"Someone said stop. Make sure they never hear from us again."*

---

## The skills

| Skill | What it does |
|---|---|
| [`wf-quick-start`](skills/wf-quick-start/SKILL.md) | Takes you from setup to your first sequence ready to go out |
| [`wf-find-businesses`](skills/wf-find-businesses/SKILL.md) | Finds real businesses that match your ideal client and scores the fit |
| [`wf-website-audit`](skills/wf-website-audit/SKILL.md) | Turns the audit into one sentence an owner cares about, and every gap into a service |
| [`wf-demo-site`](skills/wf-demo-site/SKILL.md) | Builds, checks and hosts the site that wins the meeting |
| [`wf-outreach-writer`](skills/wf-outreach-writer/SKILL.md) | Writes emails, texts and call scripts that sound like a person |
| [`wf-autopilot`](skills/wf-autopilot/SKILL.md) | Handles sequences, `wf run`, working hours, limits and senders |
| [`wf-ai-caller`](skills/wf-ai-caller/SKILL.md) | Sets up your ElevenLabs voice agent: honest AI disclosure, call briefs, results |
| [`wf-inbox-booking`](skills/wf-inbox-booking/SKILL.md) | Handles replies, stops sequences and books meetings |
| [`wf-pipeline`](skills/wf-pipeline/SKILL.md) | Runs the CRM: deals, services, revenue, upsells and the dashboard |
| [`wf-proposal`](skills/wf-proposal/SKILL.md) | Writes a one-page proposal with your own prices |
| [`wf-approval-guardrails`](skills/wf-approval-guardrails/SKILL.md) | Enforces your yes, the autopilot rules, do-not-contact, CASL / CAN-SPAM / TCPA basics |
| [`wf-wisefunnel-connector`](skills/wf-wisefunnel-connector/SKILL.md) | Runs the whole playbook from Claude chat with step-by-step cards |

Skills are plain Markdown. Want every email to mention your guarantee, or a different sequence for dentists? Ask your agent to edit the skill or the sequence.

---

## What it costs

| | Open source | Connector |
|---|---|---|
| The thinking | Your Claude Code, Codex or Cursor plan | Your Claude plan |
| The toolkit | **$0**, MIT | WiseFunnel plan with credits |
| Finding businesses | Google Places API, billed by Google | Credits, with an estimate first |
| Email · text · AI call | Your Resend · Twilio · ElevenLabs bills, or your own mailbox and phone | Credits |
| Sites | $0 on Netlify Drop, GitHub Pages or Cloudflare Pages | Hosted |

---

## How it compares

| | AI chat alone | Lead-gen SaaS | Agency platforms | **WiseFunnel Agent** |
|---|:-:|:-:|:-:|:-:|
| Remembers every business, message and deal | ✗ | ✓ | ✓ | ✓ |
| Email, text **and** AI calls in one sequence | ✗ | partly | partly | ✓ |
| Builds the site that wins the meeting | by hand | ✗ | partly | ✓ |
| Tracks setup + monthly value and upsells per client | ✗ | ✗ | partly | ✓ |
| Thinks with **your** AI | ✓ | ✗ | ✗ | ✓ |
| Autopilot you can switch off, with a yes per message by default | — | ✗ | optional | ✓ |
| You can rewrite how it works | prompts | settings | settings | every skill and line |
| Price | subscription | per seat | per month | free |

---

## Who it's for

**Built for**

- **Freelancers and small agencies** selling websites, ads, reviews and SEO to local businesses.
- **People starting an agency** who already use Claude and want the whole process laid out.
- **Agencies testing a new niche or city** before spending on ads.

**Not built for**

- Blasting thousands of cold emails. The limits and checks are there to make that hard.
- Anyone who will not follow the anti-spam and calling rules where they work.

---

## Under the hood

```text
   you ── plain words ──►  your agent  ◄── skills/ (the trade, in Markdown)
                              │
                              │  wf … --json
                              ▼
   ┌──────────────────── wf · your computer · zero dependencies ────────────────────┐
   │ pipeline.json: businesses · fit · audits · sequences · drafts · deals · costs   │
   │ sites/<id>/index.html · outbox/ (drafts, .ics) · dashboard.html · .env (keys)   │
   └──────┬────────────────┬───────────────────┬──────────────────┬─────────────────┘
          │ wf find        │ wf audit          │ wf run / wf send │
          ▼                ▼                   ▼                  ▼
   Google Places    their website    Resend (email) · Twilio (text) · ElevenLabs (AI call)
```

- `bin/wf.mjs` is the command line. `lib/` holds storage, audit, fit, sequences, autopilot, providers, money and the dashboard.
- `sequences/` holds the outreach steps as JSON, and `templates/` holds the one-file sites.
- `skills/` and `commands/` are what your agent reads. `.claude-plugin/` makes this a Claude Code plugin.
- `test/` runs with `npm test` on Node's built-in runner, with no install step.

---

## Documentation

- [Getting started](docs/getting-started.md): install, first session, keys, where data lives
- [Command reference](docs/cli.md): every `wf` command
- [Templates](docs/templates.md): the site templates and how to add your own
- [Responsible use](docs/responsible-use.md): autopilot, AI calls, anti-spam law
- [Instructions for agents](AGENTS.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

---

## FAQ

**Does it send by itself?** Only if you turn autopilot on. By default every message waits for your yes, and you send it through your provider (`wf send`) or from your own mailbox and phone.

**Is it only for websites?** No. The website opens the door, and you can sell any marketing service after that. Add your own with `wf services set <name> --monthly …`.

**Are the AI calls legal?** That depends on where you and the business are. The caller always says it is an AI, and it stops when asked. Before your first call, check the rules on automated calls, recording and consent where you work. [Responsible use](docs/responsible-use.md) has more.

**Where do the businesses come from?** From Google Places with your key, your agent's web search, a CSV, or the WiseFunnel connector. It records where each one came from and never invents one.

**Why build the site before the meeting?** Because "here is a draft we made for you" gets answers that "we build websites" does not. The draft is labelled as a draft, and it is never put on their domain without a deal.

---

## Star us

If WiseFunnel Agent helps you land a client, **star the repository** with the ★ at the top of the page. Stars help other agency owners find it and tell us what to build next.

---

## License

MIT. See [LICENSE](LICENSE). "WiseFunnel" and the WiseFunnel logo are trademarks of WiseFunnel and are not covered by the licence. Forks should use their own name.

<div align="center"><sub>Made by the team at <a href="https://wisefunnel.io">WiseFunnel</a>.</sub></div>
