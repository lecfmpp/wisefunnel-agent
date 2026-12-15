# `wf` command reference

Every command accepts `--json` for machine-readable output. Errors exit with code 1.

| Command | What it does |
|---|---|
| `wf init [--agency --name --email --phone --price --country]` | Creates `~/WiseFunnel` and saves your agency details. Safe to run again to change them. |
| `wf status` | Checks Node, the workspace, your details, templates and skills. Each failed check names its fix. |
| `wf add --name … [--city --niche --website --phone --email --address --rating --reviews --services --hours --about --maps --source]` | Adds one business. Refuses duplicates (same name and city). |
| `wf import <file.csv>` | Adds many. Columns: name, niche/category, city, address, website/url, phone, email, rating, reviews, services, hours, maps. |
| `wf update <id> --field value …` | Fixes or adds details (same flags as `add`, plus `--tagline`). |
| `wf list [--stage <stage>]` | The pipeline as a table. |
| `wf show <id>` | One business with its audit, demo site and notes. IDs can be shortened to any unique prefix. |
| `wf audit <id \| all \| url>` | Scores a home page 0–100 on ten checks. `all` checks every business not yet audited. |
| `wf templates` | Lists site templates and the niches each one fits. |
| `wf build <id> [--template name]` | Writes a one-file demo site to `~/WiseFunnel/sites/<id>/index.html`. |
| `wf draft <id> --channel email\|sms\|call --body "…" [--subject "…" --to … --body-file f.txt]` | Saves a message as **pending** and lists any problems (length, opt-out, signature, placeholders, promises). `\n` in `--body` becomes a new line. |
| `wf outbox [--all]` | Drafts waiting for approval (or every draft). |
| `wf approve <draft> [--by name]` | Marks a clean draft approved and prints a `mailto:` or `sms:` link. Refuses drafts with problems unless `--force`. |
| `wf reject <draft> [reason]` | Throws a draft away. |
| `wf sent <draft>` | Logs that you sent it; the business moves to Contacted. |
| `wf stage <id> <stage>` | New, Audited, Demo built, Contacted, Replied, Meeting, Proposal, Won, Lost. |
| `wf note <id> "text"` | Adds a dated note. |
| `wf due [--days n]` | Follow-ups due now (or within n days): touches on day 3, 7 and 14, then stop. |
| `wf dnc <email\|phone>` | Adds to the do-not-contact list and cancels pending drafts to it. Permanent. |
| `wf report` | Pipeline by stage, average website score, messages sent, deals won. |
| `wf skills install [--host claude\|codex\|cursor\|gemini] [--dir path]` | Copies the skills where your agent reads them. |

## The audit checks

| Check | Points |
|---|---|
| HTTPS | 15 |
| Loads in 2.5 s (half points under 5 s) | 15 |
| Mobile viewport | 15 |
| Page title 10–70 characters | 10 |
| Meta description | 10 |
| Tap-to-call (`tel:` link) | 10 |
| Form or booking link | 10 |
| An `<h1>` | 5 |
| LocalBusiness structured data | 5 |
| Copyright year current or last year | 5 |

No website scores 0. A site that does not load or answers with an error scores 5.
