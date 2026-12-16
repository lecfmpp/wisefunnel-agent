# Getting started

Ten minutes from nothing to your first sequence ready to go out.

## 1. Install

**With your agent (recommended).** Paste this into Claude Code, Codex, Cursor or any agent with a terminal:

```text
Install WiseFunnel Agent by running: npm install -g github:lecfmpp/wisefunnel-agent
Then run "wf skills install" (add "--host codex", "--host cursor" or "--host antigravity" if that is you),
then start the wf-quick-start skill and set up my agency.
Ask me one question at a time.
```

**As a Claude Code plugin.**

```text
/plugin marketplace add lecfmpp/wisefunnel-agent
/plugin install wisefunnel-agent@wisefunnel-agent
```

The plugin gives Claude the skills and the `/wf-start` and `/wf-today` commands. You still need the `wf` command once: `npm install -g github:lecfmpp/wisefunnel-agent`.

**By hand.**

```sh
npm install -g github:lecfmpp/wisefunnel-agent
wf skills install --host claude   # or codex, cursor, antigravity, gemini, or --dir <folder>
wf init --agency "Northlight Marketing" --name "Sam" --email "sam@example.com"
wf status
```

Requirements: Node 18 or newer. Nothing else.

## 2. Your first session

Ask your agent: **"start WiseFunnel quick start"** (or type `/wf-start` in Claude Code). It will:

1. Ask your agency name, your name, your email and your booking link (`wf init`).
2. Set what you sell and for how much (`wf services`) and who your ideal client is (`wf icp`).
3. Find real businesses (`wf find`, web search or a CSV), check their websites (`wf audit all`) and rank them (`wf fit`).
4. Build a demo site for the best fit (`wf build`).
5. Put the best fits in a sequence (`wf enroll`) and show what would go out (`wf run --dry-run`). Every message waits for your yes.

## 3. Sending: your keys or your own mailbox

`wf providers` shows what is set up. Put keys in `~/WiseFunnel/.env`:

```sh
GOOGLE_PLACES_API_KEY=…          # wf find
RESEND_API_KEY=…                 # email
WF_FROM_EMAIL="Sam <sam@yourdomain.com>"
TWILIO_ACCOUNT_SID=…             # texts
TWILIO_AUTH_TOKEN=…
TWILIO_FROM=+15195550100
ELEVENLABS_API_KEY=…             # AI calls (see skills/wf-ai-caller)
ELEVENLABS_AGENT_ID=…
ELEVENLABS_PHONE_NUMBER_ID=…
```

Every key is optional. Without a sender, `wf approve` gives you a link that opens the message in your own mail app or phone.

## 4. Every day after that

Ask **"what should I do today?"** (`/wf-today`). It runs what is due (`wf run`), lists drafts waiting for your yes, replies to answer and meetings to prepare. `wf report` and `wf dashboard` show what the pipeline is worth.

## Where your data lives

`~/WiseFunnel/` holds `pipeline.json` (businesses, sequences, drafts, deals, costs, do-not-contact list, history), `config.json` (your agency, services, ideal client, autopilot), `.env` (your keys), `sites/` (demo sites), `outbox/` (a copy of every draft and meeting files) and `dashboard.html`. Move it with `WF_HOME=/path`. Back it up like any folder.

## Uninstall

```sh
npm uninstall -g wisefunnel-agent
rm -rf ~/.claude/skills/wf-*      # Claude Code
rm -rf ~/.agents/skills/wf-*      # Codex, Cursor, Antigravity CLI, Gemini CLI
```

Your `~/WiseFunnel` folder is never touched by uninstalling.
