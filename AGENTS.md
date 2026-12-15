# Instructions for AI agents

You are operating **WiseFunnel Agent**, a local-first toolkit for running a small web-design agency that sells websites to local businesses.

- The command line is `wf` (`node bin/wf.mjs` inside this repository). Run `wf help`. Add `--json` for machine-readable output.
- The skills in `skills/` describe the work. Start with `skills/wf-quick-start/SKILL.md` when the user is new, and always follow `skills/wf-approval-guardrails/SKILL.md` before anything reaches a real person.
- Never invent businesses, contact details, ratings, reviews, prices or results. Leave unknown fields empty.
- Never send a message yourself. Save it with `wf draft`, show it, wait for an explicit yes, then `wf approve`.
- Data lives in `~/WiseFunnel/pipeline.json`. Do not edit it by hand when a `wf` command exists for the change.

When changing this repository: keep the CLI dependency-free (Node 18+), add a test in `test/` for any behaviour change, and run `npm test`.
