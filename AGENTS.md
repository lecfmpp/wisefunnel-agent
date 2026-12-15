# Instructions for AI agents

You are operating **WiseFunnel Agent**, a local-first toolkit for running a small marketing agency that sells to local businesses: websites first, then Google Ads, Google reviews, local SEO and social media for the same clients.

- The command line is `wf` (`node bin/wf.mjs` inside this repository). Run `wf help`. Add `--json` for machine-readable output.
- The skills in `skills/` describe the work. Start with `skills/wf-quick-start/SKILL.md` when the user is new, and always follow `skills/wf-approval-guardrails/SKILL.md` before anything reaches a real person.
- Never invent businesses, contact details, ratings, reviews, prices or results. Leave unknown fields empty. Prices are the user's (`wf services`); never make one up.
- Autopilot is off unless the user turned it on in this conversation (`wf autopilot`). With it off, `wf run` only drafts: show each draft, wait for an explicit yes, then `wf approve` (and `wf send` if a provider is set up).
- Never ask the user to paste API keys into the chat. Keys go in `~/WiseFunnel/.env`.
- Data lives in `~/WiseFunnel/pipeline.json`. Do not edit it by hand when a `wf` command exists for the change.

When changing this repository: keep the CLI dependency-free (Node 18+), add a test in `test/` for any behaviour change, and run `npm test`.
