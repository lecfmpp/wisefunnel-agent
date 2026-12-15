---
name: wf-pipeline
description: Runs the agency's CRM — what is due today, moving deals through New, Audited, Demo built, Contacted, Replied, Meeting, Proposal, Won and Lost, what every deal and client is worth (setup + monthly), what was spent to win them, selling more services to the same client, and the pipeline dashboard. Use when the user asks "what should I do today", "how much is my pipeline worth", "what's my MRR", "move X to proposal", "we closed X", or "show my dashboard".
---

# Pipeline, CRM and revenue

## What you sell, what it costs

- `wf services` — the user's services and prices (website, Google Ads, review growth, local SEO, social). Example prices until they set theirs.
- `wf costs` — what each action costs them (search, website check, contact, demo site, email, text, AI call). One business through the whole sequence is about a dollar.

## Offers and deals

```sh
wf offer <id> --suggest          # services this business needs, from its gaps
wf offer <id> website --setup 1800 --monthly 129
wf won <id> website              # client! stage → Won
wf lost <id> google-ads
```

When a client is won, `wf won` lists what else they need. Offer it later: a website client is the easiest Google Ads or reviews client you will ever get.

## "What should I do today?"

1. `wf run --dry-run` and `wf outbox` — what goes out and what waits for a yes
2. `wf list --stage Replied` and `--stage Meeting` — people to answer or prepare for
3. `wf due` — manual follow-ups outside a sequence
4. If fewer than 10 businesses are active, find more (`wf-find-businesses`)

## Worth and progress

- `wf report` — counts by stage, open pipeline (first-year value), weighted forecast (by the odds of each stage), recurring revenue, setup fees won, and what was spent.
- `wf dashboard` — writes `~/WiseFunnel/dashboard.html`: the same board as the WiseFunnel app's My pipeline, with every deal's services and value. Open it for the user.

Never present the forecast as a promise. It is the open value times the odds of each stage.
