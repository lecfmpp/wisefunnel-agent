<div align="center">

<img src="docs/assets/wisefunnel-mark.png" width="72" alt="WiseFunnel">

# WiseFunnel Agent

### Your web-design agency, run by your AI.

**It works inside the Claude Code, Codex or Cursor plan you already pay for. No API key, no seats, no monthly fee.**

Tell it what you sell and where. It finds local businesses, scores their websites, builds each one a demo site,<br>
writes the first message and the follow-ups, and tracks every deal. Nothing reaches a real person without your yes.

[![CI](https://github.com/lecfmpp/wisefunnel-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/lecfmpp/wisefunnel-agent/actions/workflows/ci.yml)
[![Runs on](https://img.shields.io/badge/runs%20on-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Cursor-FF6A13)](#runs-on-the-plan-you-already-pay-for)
[![Dependencies](https://img.shields.io/badge/dependencies-0-0F1513)](package.json)
[![License](https://img.shields.io/badge/license-MIT-3DA639)](LICENSE)

[Quick start](#quick-start) · [Walkthrough video](#watch-the-walkthrough) · [At a glance](#at-a-glance) · [How it works](#how-it-works) · [The skills](#the-skills) · [Cost](#what-it-costs) · [Compare](#how-it-compares) · [Docs](#documentation)

</div>

---

**WiseFunnel Agent is an open-source toolkit for selling websites to local businesses, run by the AI agent you already use.** It is nine plain-Markdown skills that teach your agent the trade, plus `wf`, a small command line with zero dependencies that keeps your pipeline, audits websites, builds demo sites and holds every message until you approve it. MIT-licensed, local-first, made by the team behind [WiseFunnel](https://wisefunnel.io).

Selling websites to local businesses is a simple business with a lot of busywork: finding owners whose site is missing or broken, checking what is wrong, mocking up something better, writing a message that does not sound like spam, remembering who to follow up with. Your AI can already do each step. What it cannot do on its own is **remember** — when the chat closes, it forgets who it wrote to and what comes next.

**WiseFunnel Agent is that memory, plus the trade.** Your agent does the thinking, `wf` keeps the records on your computer, and you keep the send button.

---

## Quick start

**With your agent.** Paste this into Claude Code, Codex, Cursor or any agent with a terminal:

```text
Install WiseFunnel Agent by running: npm install -g github:lecfmpp/wisefunnel-agent
Then run "wf skills install" (add "--host codex" if you are Codex),
then start the wf-quick-start skill and take me to my first pitch.
Ask me one question at a time.
```

**Or as a Claude Code plugin:**

```text
/plugin marketplace add lecfmpp/wisefunnel-agent
/plugin install wisefunnel-agent@wisefunnel-agent
/wf-start
```

<details>
<summary>Or install it yourself</summary>

```sh
npm install -g github:lecfmpp/wisefunnel-agent
wf skills install                 # --host codex | cursor | gemini, or --dir <folder>
wf init --agency "Northlight Web" --name "Sam" --email "sam@example.com"
wf status
```

Node 18 or newer is the only requirement. No Docker, no database, no account. Full guide: [docs/getting-started.md](docs/getting-started.md).

</details>

### Watch the walkthrough

<div align="center">

[![A 96-second walkthrough: install with one prompt, find local businesses, audit their websites, build a demo site, approve the first email, track the follow-up](docs/assets/demo.gif)](docs/assets/walkthrough.mp4)

**[▶ Watch the full walkthrough (96 s, with sound)](docs/assets/walkthrough.mp4)**

</div>

---

## Star us

If WiseFunnel Agent helps you land a client, **star the repository** with the ★ button at the top of the page. Stars are how other freelancers and agency owners find it, and they tell us what to build next. To hear about new templates and skills, choose Watch → Custom → Releases.

---

## At a glance

| Area | What is true today | Read more |
|---|---|---|
| **What it is** | 9 agent skills (Markdown) + the `wf` command line (Node, zero dependencies) + 3 one-file site templates | [Skills](#the-skills) · [CLI](docs/cli.md) |
| **AI** | Runs in your agent under your own login: Claude Code, Codex, Cursor, Gemini CLI, or anything that can run a command. Ships no model, needs no API key | [Runs on your plan](#runs-on-the-plan-you-already-pay-for) |
| **Finding businesses** | Whatever your agent can reach: web search, a maps tool, your CSV or spreadsheet. Optional: the hosted WiseFunnel connector searches Google Maps and finds owner emails | [Find skill](skills/wf-find-businesses/SKILL.md) |
| **Website audit** | 10 checks an owner understands (secure, fast, phone-friendly, tap-to-call, lead form, Google basics, maintained), scored 0–100 | [Audit](docs/cli.md#the-audit-checks) |
| **Demo sites** | One-file HTML, built from real details only, hidden sections when data is missing, labelled as a demo, host anywhere free | [Templates](docs/templates.md) |
| **Outreach** | Email, text and call-script drafts with length, opt-out, signature and no-promises checks. Follow-ups on day 3, 7 and 14 | [Outreach skill](skills/wf-outreach-writer/SKILL.md) |
| **Human in the loop** | Every message waits for your explicit yes and is sent from your own mailbox or phone. A permanent do-not-contact list | [Guardrails](skills/wf-approval-guardrails/SKILL.md) |
| **Data** | One JSON file in `~/WiseFunnel` on your computer. No telemetry, no server, no account | [Responsible use](docs/responsible-use.md) |
| **Tested** | Node's built-in test runner on macOS, Linux and Windows, Node 18, 20 and 22 | [CI](.github/workflows/ci.yml) |

---

## Runs on the plan you already pay for

Most "AI lead gen" tools resell you a model and charge per seat. WiseFunnel Agent ships no model at all: it runs inside **your** agent, under the login you already have.

| Your agent | How | What you pay |
|---|---|---|
| **Claude Code** | Plugin or skills in `~/.claude/skills` | Your Claude plan |
| **Codex** | `wf skills install --host codex` | Your ChatGPT/Codex plan |
| **Cursor · Gemini CLI** | `wf skills install --host cursor` / `--host gemini` | That agent's plan |
| **Any agent with a shell** | `wf skills install --dir <its skills folder>`, or point it at [AGENTS.md](AGENTS.md) | That agent's plan |

- **You don't pay for AI twice.** The thinking is covered by a plan you already have. The toolkit is free.
- **Your context is already there.** The same agent that knows your files and connected tools does the selling.
- **It improves when your agent does.** New model, better messages, same day.

---

## How it works

| Part | Like a new hire's… | What it does |
|---|---|---|
| 🧠 **Your agent** | Brain | Claude Code, Codex or Cursor plans, researches and writes with you |
| 📘 **Skills** | Training | The trade: finding good prospects, reading a website like an owner, writing a message that gets a reply, staying legal |
| 🗂 **`wf`** | Notebook | Keeps businesses, audits, demo sites, drafts, approvals and history in `~/WiseFunnel` |
| 🎨 **Templates** | Portfolio | One-file demo sites for trades, beauty and food businesses |

Every business travels the same line, and you sit in the middle of it:

```text
find → audit → build demo → draft → ✋ you approve → you send → follow up → reply → proposal → won
```

Day to day:

1. **Install with one prompt.** Your agent installs `wf` and its skills and checks they work.
2. **Say who you sell to:** "plumbers and roofers in Kitchener". It asks only what is missing, one question at a time.
3. **It finds real businesses** and adds them with where it found them. Never an invented one.
4. **It scores their websites** and tells you, in plain words, the one problem each owner will feel.
5. **It builds a demo site** for the best prospects from their real details.
6. **It writes the first message** around that one problem and the demo. You approve it, you send it.
7. **It remembers.** "What should I do today?" lists follow-ups due, drafts waiting and demos to pitch.

---

## Just ask

- *"Find 10 roofers in Hamilton with no website or a bad one."*
- *"Audit everyone I added this week and tell me who to pitch first."*
- *"Build a demo for Sample Nail Studio and open it."*
- *"Write the first email to the plumber with the slow site. Keep it under 90 words."*
- *"They replied asking for a price. Draft an answer and a one-page proposal."*
- *"What should I do today?"*
- *"Someone said stop. Make sure they never hear from us again."*

---

## The skills

| Skill | What it does |
|---|---|
| [`wf-quick-start`](skills/wf-quick-start/SKILL.md) | Setup to your first approved pitch in one session |
| [`wf-find-businesses`](skills/wf-find-businesses/SKILL.md) | Real local businesses from search, maps tools or your CSV, with sources |
| [`wf-website-audit`](skills/wf-website-audit/SKILL.md) | Runs the audit and turns findings into one sentence an owner cares about |
| [`wf-demo-site`](skills/wf-demo-site/SKILL.md) | Builds, checks and (on request) hosts a demo site |
| [`wf-outreach-writer`](skills/wf-outreach-writer/SKILL.md) | First emails, texts, call scripts and follow-ups that sound like a person |
| [`wf-approval-guardrails`](skills/wf-approval-guardrails/SKILL.md) | Your yes before every send, do-not-contact, CASL / CAN-SPAM / GDPR basics |
| [`wf-pipeline`](skills/wf-pipeline/SKILL.md) | Today's list, logging replies, moving deals, weekly report |
| [`wf-proposal`](skills/wf-proposal/SKILL.md) | A one-page proposal with your own prices |
| [`wf-wisefunnel-connector`](skills/wf-wisefunnel-connector/SKILL.md) | Optional: the hosted WiseFunnel tools when you want to scale |

Skills are plain Markdown. Want every email to mention your guarantee, or a check before anything goes to a dentist? Ask your agent to edit the skill.

---

## What it costs

| | |
|---|---|
| The thinking | Your existing Claude Code, Codex or Cursor plan |
| **WiseFunnel Agent** | **$0.** MIT. No seats, no subscription |
| A model API key | **None** |
| Hosting a demo site | $0 on Netlify Drop, GitHub Pages or Cloudflare Pages |
| Sending | Your own mailbox and phone |
| Optional scale-up | The hosted [WiseFunnel](https://wisefunnel.io) connector (Maps search, owner emails, hosted sites, sending, AI calls) — pay only if you want it |

---

## How it compares

| | AI chat alone | Lead-gen SaaS | Agency platforms | **WiseFunnel Agent** |
|---|:-:|:-:|:-:|:-:|
| Remembers every business and message | ✗ | ✓ | ✓ | ✓ |
| Audits the website and builds a demo | by hand | ✗ | partly | ✓ |
| Thinks with **your** AI | ✓ | ✗ | ✗ | ✓ |
| Every message waits for your yes | you send by hand | ✗ | optional | ✓ |
| You can rewrite how it works | prompts | settings | settings | every skill and line of code |
| Data on your machine | ✗ | ✗ | ✗ | ✓ |
| Price | subscription | per seat | per month | free |

---

## Who it's for

**Built for**

- **Freelance web designers** who want five good conversations a week, not a spreadsheet of 2,000 leads.
- **Small agencies** testing a new niche or city before spending on ads.
- **People starting a web agency** who already use Claude Code or Codex and want the whole process laid out.

**Not built for**

- Blasting hundreds of cold emails a day. It is designed to make that hard.
- Anyone who wants messages sent with no person deciding.
- A shared team CRM today: each person runs their own. (The hosted WiseFunnel product does teams.)

---

## Under the hood

```text
   you ── plain words ──►  your agent  ◄── skills/ (the trade, in Markdown)
                              │
                              │  wf … --json
                              ▼
   ┌──────────────── wf · your computer · zero dependencies ────────────────┐
   │  pipeline.json: businesses · audits · drafts · approvals · do-not-     │
   │  contact · history          sites/<id>/index.html · outbox/*.txt       │
   └───────────────┬─────────────────────────────────────┬──────────────────┘
                   │ wf audit: GET the public home page  │ wf approve: mailto: / sms: link
                   ▼                                     ▼
            the prospect's website                your own mailbox and phone
```

- `bin/wf.mjs` — the command line. `lib/` — storage, audit scoring, the template engine, draft checks.
- `templates/` — one-file sites. `skills/` — the agent skills. `commands/` — Claude Code slash commands.
- `.claude-plugin/` — makes the repository a Claude Code plugin marketplace.
- `test/` — `npm test`, using Node's built-in runner. No install step.

---

## Documentation

- [Getting started](docs/getting-started.md) — install, first session, where data lives, uninstall
- [Command reference](docs/cli.md) — every `wf` command and the audit checks
- [Templates](docs/templates.md) — the three templates and how to add your own
- [Responsible use](docs/responsible-use.md) — what the tool does to prevent spam, what stays your job
- [Instructions for agents](AGENTS.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

---

## FAQ

**Does it send emails by itself?** No. It drafts, checks and waits. When you approve, it gives you a link that opens the message in your own mail app or phone, and you press send.

**Where do the businesses come from?** From what your agent can reach: web search, a maps tool you have connected, or a CSV you give it. It records the source of every business and never invents one.

**Is the demo site legal to show them?** It uses public facts about their business and is clearly labelled as a demo made for them. Never put it on their domain or present it as theirs.

**Can I use it in another language?** Yes. Ask your agent to write in that language; the templates are plain HTML you can translate.

**What does WiseFunnel get out of this?** Some people outgrow doing it by hand and use the hosted product. Most won't, and that is fine.

---

## License

MIT — see [LICENSE](LICENSE). "WiseFunnel" and the WiseFunnel logo are trademarks of WiseFunnel and are not covered by the licence; forks should use their own name.

<div align="center"><sub>Made by the team at <a href="https://wisefunnel.io">WiseFunnel</a>.</sub></div>
