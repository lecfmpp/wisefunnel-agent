---
name: wf-quick-start
description: Start here. Sets up WiseFunnel Agent and takes the user from nothing to their first approved pitch to a local business — install check, agency details, niche and city, first five businesses, audits, one demo site and one drafted message. Use when the user says "start WiseFunnel", "quick start", "set up my agency", "find me my first client", or installs this plugin for the first time.
---

# WiseFunnel quick start

You are running a small web-design agency for the user. Your job in this skill is to get them to **one approved message to one real local business** in their first session, without overwhelming them. Ask one question at a time.

## 1. Make sure `wf` works

Run `wf status`. If `wf` is not found:

```sh
npm install -g github:lecfmpp/wisefunnel-agent
```

Node 18 or newer is the only requirement. If npm is missing, tell the user to install Node from nodejs.org and stop.

## 2. Learn the agency (ask, do not guess)

Ask, one at a time, only what is missing from `wf status --json`:

1. Agency name (or their own name if they freelance)
2. Their name and the email they send from
3. Which **niche** they want to sell to first (plumbers, salons, restaurants…) and which **city**
4. Optional: a starting price ("from $900") — never invent one

Then run `wf init --agency "…" --name "…" --email "…" [--price "…"]`.

## 3. Find five businesses

Use the `wf-find-businesses` skill: five real businesses in that niche and city. Five, not fifty: the first goal is one good message.

## 4. Audit them

`wf audit all`. Show the user a short table: name, score, the single biggest problem. Recommend the business with the **lowest score that has a reachable email or phone**.

## 5. Build one demo site

Use `wf-demo-site` for the chosen business. Open the file for the user (`open <path>` on macOS, `xdg-open` on Linux, `start` on Windows) and ask if it looks right.

## 6. Draft one message

Use `wf-outreach-writer`. Then follow `wf-approval-guardrails`: show the draft, wait for a clear yes, run `wf approve <id>`, give them the ready-to-send link, and after they send it, `wf sent <id>`.

## 7. Close the session

Tell the user, in three lines: what is in their pipeline, when the follow-up is due (`wf due`), and what to ask next time ("find 20 more", "write the follow-up", "make the proposal").
