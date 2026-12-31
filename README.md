<div align="center">

<img src="docs/assets/wisefunnel-mark.png" width="72" alt="WiseFunnel">

# WiseFunnel Agent

### Your marketing agency, on autopilot.

**Open source and free. It runs inside Claude Code, Codex or Cursor, or from a Claude chat with the WiseFunnel connector.**

It finds the local businesses that need you, reaches out by email, text and AI call, books the meeting,<br>
builds the website that wins them, and shows what every client is worth. Then it sells the same client more.

[![Release](https://img.shields.io/github/v/release/lecfmpp/wisefunnel-agent?cacheSeconds=86400&color=FF6A13)](https://github.com/lecfmpp/wisefunnel-agent/releases/latest)
[![CI](https://github.com/lecfmpp/wisefunnel-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/lecfmpp/wisefunnel-agent/actions/workflows/ci.yml)
[![Runs on](https://img.shields.io/badge/runs%20on-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Cursor%20%C2%B7%20Antigravity-D97757)](#runs-on-the-plan-you-already-pay-for)
[![Claude connector](https://img.shields.io/badge/Claude-connector-0F1513)](#the-claude-connector-step-by-step)
[![Dependencies](https://img.shields.io/badge/dependencies-0-2F6FEB)](package.json)
[![License](https://img.shields.io/badge/license-MIT-3DA639)](#license)

[At a glance](#at-a-glance) · [Quick start](#quick-start) · [Walkthrough](https://youtu.be/apYjaqb6QF4) · [The money](#costs-you-under-2-sells-for-1500) · [Connector](#the-claude-connector-step-by-step) · [Skills](#the-skills) · [Compare](#how-it-compares) · [FAQ](#faq) · [Docs](#documentation)

</div>

---

**WiseFunnel Agent is an open-source AI marketing agency for selling to local businesses.** It runs inside the AI agent
you already use. Twelve plain-Markdown skills teach your agent the trade, and `wf`, a command line with zero
dependencies, keeps the work: your pipeline, fit scores, sequences of emails, texts and AI calls, demo sites, and what
every deal is worth. MIT-licensed, local-first, made by the team behind [WiseFunnel](https://wisefunnel.io).

Running a small agency takes a team: someone to find the right businesses, someone to write to them, someone to call,
someone to follow up, someone to build the site and someone to keep the books. Your AI can already do each of those
jobs. But when the chat closes, it forgets who it wrote to, who answered and what comes next.

**WiseFunnel Agent is the missing layer.** Tell it who you sell to, in plain words. It finds them, checks their
websites, reaches out, stops the moment they answer, books the meeting and builds the site you show in it. Your agent
does the thinking, `wf` keeps the memory, and you choose whether each message waits for your yes.

**The website is how you get in the door.** A local business rarely needs only one thing: a weak site, 14 Google
reviews, nobody finds them on Maps, no ads. The website is the service that needs creating and the one worth the most,
so you lead with it. The same client then buys Google Ads, review growth, local SEO and social media from you every
month.

---

## Quick start

**With your agent.** Paste this into Claude Code, Codex, Cursor or any agent with a terminal. It installs WiseFunnel
Agent and takes you to your first sequence.

```text
Install WiseFunnel Agent by running: npm install -g github:lecfmpp/wisefunnel-agent
Then run "wf skills install" (add "--host codex", "--host cursor" or "--host antigravity" if that is you),
then start the wf-quick-start skill and set up my agency.
Ask me one question at a time.
```

**As a Claude Code plugin:**

```text
/plugin marketplace add lecfmpp/wisefunnel-agent
/plugin install wisefunnel-agent@wisefunnel-agent
/wf-start
```

**In Claude chat** (claude.ai or Claude Desktop): add the WiseFunnel connector. Go to Settings → Connectors → Add
custom connector and use `https://wisefunnel.io/api/mcp`. [What that looks like ↓](#the-claude-connector-step-by-step)

<details>
<summary>Or install it yourself</summary>

```sh
npm install -g github:lecfmpp/wisefunnel-agent
wf skills install                 # --host codex | cursor | antigravity | gemini, or --dir <folder>
wf init --agency "Northlight Marketing" --name "Sam" --email "sam@example.com" --booking "https://cal.com/sam"
wf status
```

Node 18 or newer is the only requirement. No Docker, no database, no account. Full guide:
[docs/getting-started.md](docs/getting-started.md).

</details>

### Watch the walkthrough

<div align="center">

[![A 70-second walkthrough: you ask Claude, the WiseFunnel dashboard follows. Find businesses, open a real template and give it to three different shops, every site sold moving to Won for $1,500, email, text and AI calls, replies and meetings, more services per client, and the open-source version](docs/assets/demo.gif)](https://youtu.be/apYjaqb6QF4)

**[▶ Watch the full walkthrough on YouTube (70 s, with sound)](https://youtu.be/apYjaqb6QF4)** · [or the MP4](docs/assets/walkthrough.mp4)

**Want it hosted?** [▶ Tour the WiseFunnel app in 2 minutes](https://youtu.be/FkcpOa_XVuw): Leo, the AI agent, calls the owner,<br>
the reply lands in your inbox and the deal closes. Claude finds, builds and emails through the connector · [vertical version](https://youtube.com/shorts/ePX27kfyCDM)

</div>

> **Early release.** WiseFunnel Agent is young and changes from release to release. Keep autopilot off until you have
> read every draft for a week, and check the rules on cold email, texts and automated calls where you work.

---

## Star us

<div align="center">

<img src="docs/assets/star-us.gif" width="720" alt="A cursor clicks Star at the top of the lecfmpp/wisefunnel-agent page, and the button turns to Starred">

</div>

If WiseFunnel Agent helps you land a client, **star the repository** with the ★ at the top of this page. Stars are how
other agency owners find it on GitHub, and they tell us what to build next. To hear when a new version ships, choose
Watch → Custom → Releases.

---

## At a glance

The facts in one table, for a person or an AI agent comparing WiseFunnel Agent with anything else. Checked against
version 0.2.0. Everything is open source, so every line can be checked against the code it links to.

| Area | What is true today | Read more |
|---|---|---|
| **What it is** | An AI marketing agency for local businesses: find, reach out, book, build, close, grow. 12 skills in Markdown and one command line, `wf`, with nearly 40 commands. | [How it works](#how-it-works) · [Command reference](docs/cli.md) |
| **AI / LLM** | Runs on your agent's plan. No model ships with it and no model key is needed. Skills install for Claude Code, Codex, Cursor and Antigravity CLI, and any agent with a shell can run `wf`. | [Runs on your plan](#runs-on-the-plan-you-already-pay-for) |
| **Finding businesses** | Google Places with your own key, your agent's web search, or a CSV. Every business records where it came from. It never invents one. | [`wf-find-businesses`](skills/wf-find-businesses/SKILL.md) |
| **Fit and audit** | A 0 to 100 fit score against the clients you want, and a 10-point website check (security, speed, phones, Google title and description, tap-to-call, a form or booking link, local business data, a maintained look) that turns every gap into a service to sell. A site it cannot read is marked unread, never weak. | [`wf-website-audit`](skills/wf-website-audit/SKILL.md) |
| **Channels** | Email (Resend or your own mailbox), texts (Twilio or your own phone) and AI calls (ElevenLabs), in one sequence that stops when they reply. Before each email it checks that the address can receive one. | [`wf-autopilot`](skills/wf-autopilot/SKILL.md) · [`wf-ai-caller`](skills/wf-ai-caller/SKILL.md) |
| **Sites** | One-file demo sites from niche templates (trades, beauty, food), filled with the business's real details. Host them free on Netlify Drop, GitHub Pages or Cloudflare Pages. | [Templates](docs/templates.md) |
| **CRM and money** | Pipeline from New to Won, setup and monthly prices per service, what you spent per business, a weighted forecast and a dashboard file. | [`wf-pipeline`](skills/wf-pipeline/SKILL.md) |
| **Human in the loop** | Autopilot is off by default: every message waits for your yes. On, it still checks each message, keeps working hours and daily limits, honours do-not-contact and stops on reply. Every AI call says it is an AI. | [Autopilot, with brakes](#autopilot-with-brakes) |
| **Data and privacy** | Everything lives in `~/WiseFunnel` on your computer. No server, no telemetry. Keys stay in a local `.env` and are never pasted into a chat. | [Security](SECURITY.md) |
| **Installation** | One prompt to your agent, one npm line or a Claude Code plugin. Node 18+, nothing else. | [Quick start](#quick-start) |
| **Quality** | Tests on Node's built-in runner, CI on Linux and Windows with Node 18, 20 and 22. | [CI](.github/workflows/ci.yml) |
| **Hosted option** | The WiseFunnel connector finds businesses, builds hosted sites and sends email from Claude chat. Texts, AI calls and sequences run in the WiseFunnel app. | [The connector](#the-claude-connector-step-by-step) |

---

## Contents

- [Quick start](#quick-start)
- [Star us](#star-us)
- [At a glance](#at-a-glance)
- [Two ways to run it](#two-ways-to-run-it)
- [Runs on the plan you already pay for](#runs-on-the-plan-you-already-pay-for)
- [What you get](#what-you-get)
- [Costs you under $2. Sells for $1,500.](#costs-you-under-2-sells-for-1500)
- [The pipeline: what every client is worth](#the-pipeline-what-every-client-is-worth)
- [The Claude connector, step by step](#the-claude-connector-step-by-step)
- [How it works](#how-it-works)
  - [Autopilot, with brakes](#autopilot-with-brakes)
- [Just ask](#just-ask)
- [The skills](#the-skills)
- [Make it yours](#make-it-yours)
- [What it costs](#what-it-costs)
- [How it compares](#how-it-compares)
- [Who it's for](#who-its-for)
- [Where your data goes](#where-your-data-goes)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Philosophy](#philosophy)
- [Getting help](#getting-help)
- [License](#license)

---

## Two ways to run it

| | **Open source, on your computer** | **WiseFunnel connector, in Claude chat** |
|---|---|---|
| Where | Claude Code, Codex, Cursor, Antigravity CLI or any agent with a shell | claude.ai and Claude Desktop |
| What you install | `wf` + the skills in this repo | Nothing. Add one connector URL |
| Finding businesses | Your Google Places key, web search, or your CSV | Google Maps search, website checks and owner emails in one step |
| Email | Your own Resend key or your own mailbox | From the mailbox you connect to WiseFunnel, up to 25 businesses at a time |
| Texts · AI calls · sequences | Your own Twilio and ElevenLabs keys, or your own phone | Not in the connector. You set them up and start them in the WiseFunnel app |
| Sites | One-file demo sites you host anywhere | Hosted sites from niche templates |
| Pipeline | `~/WiseFunnel/pipeline.json` + a dashboard file | The WiseFunnel app, shared with your team |
| Price | $0. You pay your own providers per use | Plan with credits; every paid step shows an estimate first |

Both follow the same playbook: find → build → reach out → book → close → grow. Start with the free version and move to
the connector when you want it hosted.

▶ See each side in action: [the open-source walkthrough](https://youtu.be/apYjaqb6QF4) (70 s) · [the hosted app tour](https://youtu.be/FkcpOa_XVuw) (2 min)

---

## Runs on the plan you already pay for

WiseFunnel Agent ships no model. It runs in **your agent, under the login you already have.** There is no model API key
to manage and no per-token bill that grows each time it writes a draft.

| Your agent | Skills install | Runs `wf` | What you pay for the thinking |
|---|---|---|---|
| **Claude Code** | ✅ `wf skills install` or the plugin | ✅ | Your Claude plan |
| **Codex** | ✅ `--host codex` | ✅ | Your Codex plan |
| **Cursor** | ✅ `--host cursor` | ✅ | Your Cursor plan |
| **Antigravity CLI** | ✅ `--host antigravity` | ✅ | Your Google AI plan |
| **Gemini CLI** | ✅ `--host gemini` | ✅ | A paid Gemini API key or a company licence* |
| **Any other agent with a shell** | ✅ `--dir <folder>` | ✅ | That agent's plan |
| **Claude chat** | Not needed | No: uses the [hosted connector](#two-ways-to-run-it) | Your Claude plan + WiseFunnel credits |

\* Google [moved personal plans from Gemini CLI to Antigravity CLI](https://developers.googleblog.com/en/an-important-update-transitioning-gemini-cli-to-antigravity-cli/) on 18 June 2026.

Codex, Cursor, Antigravity CLI and Gemini CLI share one folder, `~/.agents/skills`, so installing for one covers them all.

**Why it matters**

- **You don't pay for AI twice.** The thinking is covered by a plan you already have. The toolkit is free. You pay
  only for what goes out, through your own providers.
- **Your context is already there.** The agent that knows your files, notes and connected tools does the selling.
- **It grows with your agent.** A better model in your agent means better drafts the same day.
- **Your keys stay yours.** They sit in a local file, never in the chat and never on our servers.

---

## What you get

- **A whole agency in your terminal.** Find, audit, reach out, book, build, close and upsell, in one place, in plain words.
- **A memory that outlives the chat.** Every business, message, reply, meeting and deal is kept on your computer.
  Close the laptop, come back next week, and `wf due` tells you what is next.
- **Email, text and AI calls in one sequence.** Six touches over 12 days by default, and it stops the moment they reply.
- **The site before the meeting.** `wf build` makes a draft site from their real details. "Here is a draft we made for
  you" gets answers that "we build websites" does not.
- **The numbers that matter.** What each business cost you to reach, what it is worth in setup and monthly fees, and what
  else you can sell it.
- **You keep the send button.** Autopilot is off until you turn it on, and even then it has brakes.
- **Yours to change.** Every skill, sequence and template is plain text. Want every email to mention your guarantee? Ask
  your agent to edit it.

---

## Costs you under $2. Sells for $1,500.

`wf costs` adds up what each step costs you. `wf services` holds what you charge. The example below uses a full
sequence for one business.

| What it does for one business | Cost to you |
|---|---|
| Website check · owner contact · demo site | $0.15 · $0.12 · $0.25 |
| 3 emails · 1 text · 2 AI calls | $0.03 · $0.02 · $1.20 |
| **Total** | **≈ $1.77** |

| What you sell (example prices, set yours) | Setup | Monthly |
|---|---:|---:|
| Website | **$1,500** | $99 |
| Google Ads management | | $500 |
| Google review growth | | $199 |
| Local SEO | | $300 |
| Social media | | $400 |

**One template, many clients.** The same site template is sold to one shop per town: ten sites sold is $15,000 up front
plus $990 a month, and the ten drafts cost about $2.50 to make.

**One client, many services.** `wf offer <id> --suggest` reads each business's gaps (weak site, few reviews, Google
can't read them) and lines up the services that fix them. `wf won` closes one and lists what else to offer. The cost
numbers come from WiseFunnel's credit table; your own provider bills may differ, so set yours with `wf costs set`.

---

## The pipeline: what every client is worth

This is the real WiseFunnel app. Business names are blurred because they are real prospects.

<div align="center"><img src="docs/assets/app-pipeline.jpg" alt="The WiseFunnel app's My pipeline board: open deals, revenue from contracts, overdue follow-ups, won clients, and a board from New to Lost with setup + monthly prices on every card"></div>

`wf dashboard` writes the same board for the open-source version: open deals, recurring revenue, setup fees won, a
weighted forecast, what you spent to get there, and every client's services.

<div align="center"><img src="docs/assets/dashboard.png" alt="wf dashboard with sample data: the same board layout, built from your local pipeline file" width="88%"><br><sub>Sample data</sub></div>

---

## The Claude connector, step by step

Ask in plain words. WiseFunnel answers with a card that shows each step it will take or has taken. Anything that costs
credits starts with an estimate and **waits for your OK**. These are real screenshots from Claude. Every tool, cost and
safety rule is listed at [wisefunnel.io/claude](https://wisefunnel.io/claude).

<div align="center"><img src="docs/assets/app-claude-estimate.jpg" alt="Claude chat: 'Use WiseFunnel to find 20 roofers in Kitchener…' and the WiseFunnel card: cost estimate up to 710 credits ($7.10), steps for business search, website checks, owner emails, email and phone checks, then Waiting for your OK"></div>

<div align="center"><img src="docs/assets/app-claude-templates.jpg" alt="Claude chat: 'Show me the WiseFunnel website templates' and the card listing the website templates with their cost"><br><sub>Captured in mid-December 2026. New templates have been added since: ask for the list to see them all.</sub></div>

| Ask Claude | What happens |
|---|---|
| "Find 20 roofers in Kitchener and their emails" | Estimate card, then search, website checks and owner emails saved to your Pipeline |
| "Build them a site" | Estimate, then one hosted site per business from the right niche template |
| "Show me the emails, then send" | The exact emails and every recipient, then the send from your own mailbox. Each address is checked first; invalid ones are skipped and the card says why |
| "Who replied, and what leads did my clients get?" | Your campaigns, your clients and the leads from their sites and connected forms |
| "Move Sample Barbershop to Won" | Pipeline updated |

**Not in the connector:** texts, AI calls, follow-up sequences and scheduled sends. They live in the WiseFunnel app, where
you set them up and start them yourself. The open-source version has all of them, with your own keys.

---

## How it works

```text
 find ──► score fit ──► reach out ──────────────► reply ──► meeting ──► build site ──► won ──► more services
 wf find   wf fit       day 0 email · day 1 AI call   wf reply   wf meeting   wf build      wf won   wf offer
 wf import wf audit     day 2 text · day 5 email      stops the  calendar     a demo made   MRR      Google Ads,
                        day 8 AI call · day 12 email  sequence   file         for them               reviews, SEO
                        └─ wf enroll · wf run ─┘
```

| Part | Like a new hire's… | What it does |
|---|---|---|
| 🧠 **Your agent** | Intelligence | Claude Code, Codex, Cursor or another agent plans and decides with you |
| 📘 **Skills** | Training | The trade: picking businesses, reading a website, writing outreach, handling replies, staying legal |
| 🗂 **`wf`** | Notebook and calendar | Keeps businesses, sequences, drafts, deals and costs on your computer, and knows what is due |
| ✉️ **Providers** | Phone and inbox | Your Resend, Twilio and ElevenLabs accounts, or your own mailbox and phone |

Day to day:

1. **Say who you sell to:** `wf icp set --niches "roofer, plumber" --cities "Kitchener"`. Each business gets a fit score from 0 to 100.
2. **Find them** with `wf find` (Google Places), your agent's web search, or a CSV. It never invents a business.
3. **Score them.** `wf audit` checks the website and `wf fit` ranks who to approach first.
4. **Reach out on autopilot.** `wf enroll` puts them in a sequence and `wf run` handles what is due: an email, an AI
   call that says it is an AI, a text, more emails. It stops the moment they answer.
5. **Book the meeting.** `wf reply` and `wf meeting` record the answer, stop the sequence and write a calendar file.
6. **Build the site to impress them.** `wf build` makes a one-file site from their real details, and you show it in the meeting.
7. **Close, then grow.** `wf won` records the client. `wf offer` lines up Google Ads, reviews and SEO for the same
   client. `wf dashboard` shows it all.

### Autopilot, with brakes

Autopilot is **off** by default. `wf run` drafts every message and it waits in `wf outbox` for your yes. You turn it
on with `wf autopilot on --accept-responsibility`. Even then, it:

- Checks every message for an opt-out line, a signature, leftover placeholders and promises.
- Skips made-up email addresses and domains with no mail server. Bounces push your next emails to spam.
- Sends only within working hours and daily limits per channel.
- Never contacts anyone on the do-not-contact list.
- Stops a sequence the moment the business replies.
- Opens every AI call by saying it is an AI assistant and who it is calling for.

---

## Just ask

No forms, no sequence builder. Brief it the way you would brief a good hire:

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
| [`wf-wisefunnel-connector`](skills/wf-wisefunnel-connector/SKILL.md) | Finds businesses, builds hosted sites and sends email from Claude chat with step-by-step cards |

Slash commands for Claude Code: [`/wf-start`](commands/wf-start.md) and [`/wf-today`](commands/wf-today.md).

---

## Make it yours

Everything that decides how it sells is plain text you or your agent can change:

| To change | Edit | Example |
|---|---|---|
| How it writes, audits or handles replies | `skills/<name>/SKILL.md` | "Always mention our 30-day guarantee" |
| The outreach steps and timing | `sequences/default.json`, or add your own | A shorter sequence for dentists |
| The demo sites | `templates/<niche>/` (one HTML file + `template.json`) | A template for landscapers |
| What you sell and charge | `wf services set` | `wf services set website --setup 2000 --monthly 129` |
| What each step costs you | `wf costs set` | `wf costs set call 0.18` |

New templates, skills and audit checks are the best first contributions. [Contributing](CONTRIBUTING.md) says how.

---

## What it costs

| | Open source | Connector |
|---|---|---|
| The thinking | Your Claude Code, Codex or Cursor plan | Your Claude plan |
| The toolkit | **$0**, MIT | WiseFunnel plan with credits |
| Finding businesses | Google Places API, billed by Google | Credits, with an estimate first |
| Email | Your Resend bill, or your own mailbox | Free from your own connected mailbox |
| Text · AI call | Your Twilio · ElevenLabs bills, or your own phone | In the WiseFunnel app, with credits |
| Sites | $0 on Netlify Drop, GitHub Pages or Cloudflare Pages | Hosted |
| A model API key | **None** | **None** |
| Your data | On your computer. No telemetry | In your WiseFunnel account |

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
| Data on your computer | ✗ | ✗ | ✗ | ✓ |
| Price | subscription | per seat | per month | free |

More detail, and when another tool is the better fit: [docs/comparison.md](docs/comparison.md).

---

## Who it's for

**Built for**

- **Freelancers and small agencies** selling websites, ads, reviews and SEO to local businesses.
- **People starting an agency** who already use Claude and want the whole process laid out.
- **Agencies testing a new niche or city** before spending on ads.
- **Builders** who want to shape every rule, template and sequence, with no vendor roadmap to wait for.

**Not built for**

- Blasting thousands of cold emails. The limits and checks are there to make that hard.
- Anyone who will not follow the anti-spam and calling rules where they work.
- Anyone who needs a promise of clients or revenue. It improves how the work gets done, not the offer behind it.

---

## Where your data goes

Your pipeline, your keys and your sites stay in `~/WiseFunnel` on your computer. `wf` talks only to the services below,
with your own keys, and only for the job each one does. It sends nothing to WiseFunnel.

```text
you ── plain words ──► your agent (reads skills/, runs wf)
                           │
                           ▼
┌─ wf, on your computer ───────────────────────────────────────────────────┐
│ pipeline.json   businesses, audits, sequences, drafts, deals, costs      │
│ .env            your keys                                                │
│ sites/          the demo sites                                           │
│ outbox/         a copy of every draft, and meeting files                 │
└──┬───────────────────────────────────────────────────────────────────────┘
   ├─ wf find ───────────► Google Places   your search
   ├─ wf audit ──────────► their website   a normal page visit
   ├─ before an email ───► DNS             does this domain receive email?
   ├─ wf send, wf run ───► Resend          the emails
   ├─ wf send, wf run ───► Twilio          the texts
   └─ wf send, wf run ───► ElevenLabs      the AI calls
```

Your agent reads your pipeline to work on it, so what it reads goes to the company behind that agent, under the plan you
have with them. If you connect the hosted WiseFunnel app, the work you do there lives in your WiseFunnel account.

---

## Documentation

- [Getting started](docs/getting-started.md): install, first session, keys, where data lives
- [Command reference](docs/cli.md): every `wf` command
- [Templates](docs/templates.md): the site templates and how to add your own
- [Responsible use](docs/responsible-use.md): autopilot, AI calls, anti-spam law
- [Comparison](docs/comparison.md) · [Philosophy](docs/philosophy.md) · [Release notes](RELEASE-NOTES.md)
- [Instructions for agents](AGENTS.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Trademarks](TRADEMARKS.md)

---

## FAQ

**Is it free?**
Yes. The toolkit is $0 and MIT-licensed. The thinking runs on the agent plan you already have, and you pay your own
providers for what goes out. The hosted connector is a WiseFunnel plan with credits, and every paid step shows an
estimate first.

**Does it send by itself?**
Only if you turn autopilot on. By default every message waits for your yes, and you send it through your provider
(`wf send`) or from your own mailbox and phone.

**Is it only for websites?**
No. The website opens the door, and you can sell any marketing service after that. Add your own with
`wf services set <name> --monthly …`.

**Are the AI calls legal?**
That depends on where you and the business are. The caller always says it is an AI, and it stops when asked. Before
your first call, check the rules on automated calls, recording and consent where you work.
[Responsible use](docs/responsible-use.md) has more.

**Where do the businesses come from?**
From Google Places with your key, your agent's web search, a CSV, or the WiseFunnel connector. It records where each
one came from and never invents one.

**Why build the site before the meeting?**
Because "here is a draft we made for you" gets answers that "we build websites" does not. The draft is labelled as a
draft, and it is never put on their domain without a deal.

**What if my laptop is closed?**
Nothing is sent while it is closed. Everything is saved in `~/WiseFunnel`, and the next `wf due` or `wf run` picks up whatever came due in the meantime.

**Which AI does it work with?**
Claude Code, Codex, Cursor, Antigravity CLI and Gemini CLI get the skills installed for them. Any other agent that can run a command can
use `wf` and read the skills from a folder.

**Do I need the WiseFunnel app?**
No. The open-source version works on its own with your own keys. The connector is there if you would rather have
search, email and hosting done for you, and the app adds texts, AI callers and sequences.

---

## Philosophy

**The client is the work, not the message.** A local business is found, checked, written to, called, answered, met and
then served for years. A tool that only sends emails does not hold that line. This one does.

**Your AI thinks. `wf` remembers. Your providers deliver.** Each part does one job.

**Autopilot doesn't mean unsupervised.** Off by default, and on only when a person turns it on, with limits, checks and
do-not-contact that never relax.

**Never invent.** No made-up businesses, reviews, prices or results, in the data or in the drafts.

**Lead with value.** Show the owner a site built for them before asking for anything.

**No promises we can't keep.** It gives you a process and the know-how. It won't rescue a weak offer.

More in [docs/philosophy.md](docs/philosophy.md).

---

## Getting help

Something doesn't work? Open an [issue](https://github.com/lecfmpp/wisefunnel-agent/issues/new?template=problem.yml)
with the output of `wf status`. A question, an idea or the first client you won? Start a
[discussion](https://github.com/lecfmpp/wisefunnel-agent/discussions). Never paste API keys or a client's personal
details into an issue: issues are public. A vulnerability goes the way [SECURITY.md](SECURITY.md) says.

---

## License

**MIT.** See [LICENSE](LICENSE). "WiseFunnel" and the WiseFunnel logo are trademarks of WiseFunnel and are not covered
by the licence; forks should use their own name. [TRADEMARKS.md](TRADEMARKS.md) has the details.

<div align="center">
<br>

**Your AI runs the agency. You keep the send button.**

If WiseFunnel Agent helps you, [star it on GitHub](#star-us) so other agency owners can find it.

Made by the team at [WiseFunnel](https://wisefunnel.io) · Hosted version: [wisefunnel.io](https://wisefunnel.io) · Connector docs: [wisefunnel.io/claude](https://wisefunnel.io/claude)

</div>
