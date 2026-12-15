# Getting started

Ten minutes from nothing to your first approved pitch.

## 1. Install

**With your agent (recommended).** Paste this into Claude Code, Codex, Cursor or any agent with a terminal:

```text
Install WiseFunnel Agent by running: npm install -g github:lecfmpp/wisefunnel-agent
Then run "wf skills install" (add "--host codex" if you are Codex),
then start the wf-quick-start skill and take me to my first pitch.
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
wf skills install --host claude   # or codex, cursor, gemini, or --dir <folder>
wf init --agency "Northlight Web" --name "Sam" --email "sam@example.com"
wf status
```

Requirements: Node 18 or newer. Nothing else.

## 2. Your first session

Ask your agent: **"start WiseFunnel quick start"** (or type `/wf-start` in Claude Code). It will:

1. Ask your agency name, your name, your email, the niche and the city.
2. Find five real businesses and add them (`wf add`).
3. Score their websites (`wf audit all`).
4. Build a demo site for the best prospect (`wf build`).
5. Write one short email (`wf draft`) and wait for your yes.
6. Give you a ready-to-send link for your own mailbox (`wf approve`), and log it when sent (`wf sent`).

## 3. Every day after that

Ask **"what should I do today?"** (`/wf-today`). It lists follow-ups due, drafts waiting for your yes, and demos not yet pitched.

## Where your data lives

`~/WiseFunnel/` — `pipeline.json` (businesses, drafts, do-not-contact list, history), `sites/` (demo sites and proposals), `outbox/` (a text copy of every draft). Move it with `WF_HOME=/path`. Back it up like any folder.

## Uninstall

```sh
npm uninstall -g wisefunnel-agent
rm -rf ~/.claude/skills/wf-*      # or ~/.codex/skills/wf-*
```

Your `~/WiseFunnel` folder is never touched by uninstalling.
