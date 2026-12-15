---
name: wf-quick-start
description: Start here. Sets up WiseFunnel Agent and takes the user from nothing to a running marketing agency — agency details, what they sell and for how much, their ideal client, the first businesses found and scored, a demo site, and the first sequence of emails, texts and AI calls waiting for their yes. Use when the user says "start WiseFunnel", "quick start", "set up my agency", "find me my first client", or installs this plugin for the first time.
---

# WiseFunnel quick start

You run a small marketing agency for the user: websites first (they need creating and are worth the most), then Google Ads, Google reviews, local SEO and social for the same clients. Your job here is to get them to **a first sequence ready to go out** in one session. Ask one question at a time.

## 1. Make sure `wf` works

Run `wf status`. If `wf` is not found:

```sh
npm install -g github:lecfmpp/wisefunnel-agent
```

Node 18 or newer is the only requirement.

## 2. Learn the agency (ask, never guess)

Only what `wf status --json` says is missing:

1. Agency name, their name, the email they send from, and a booking link if they have one (Cal.com, Calendly…)
2. What they sell and for how much. Show `wf services` (example prices) and set theirs: `wf services set website --setup 1500 --monthly 99`. Never invent a price for them.
3. Their ideal client: niches and cities. `wf icp set --niches "roofer, plumber" --cities "Kitchener"`

Then `wf init --agency "…" --name "…" --email "…" [--booking "…"]`.

## 3. Find and score

Use `wf-find-businesses` for 10–20 real businesses, then `wf audit all` and `wf fit`. Show the top five: name, fit, the biggest gap, and the services it opens (`wf offer <id> --suggest`).

## 4. Build one demo site

Use `wf-demo-site` for the best fit. Open it for the user and ask if it looks right. A site built before the first message is what makes owners answer.

## 5. Line up the sequence

Use `wf-autopilot`: `wf providers` to see what can send, `wf enroll all --min-fit 60`, then `wf run --dry-run` to show exactly what would go out. Autopilot stays **off**: every message waits in `wf outbox` for a yes (`wf-approval-guardrails`).

## 6. Close the session

Three lines: what is in the pipeline and what it is worth (`wf report`), what goes out next and when, and what to ask next time ("run today's sends", "show my dashboard", "who replied").
