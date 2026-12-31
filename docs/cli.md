# `wf` command reference

Every command accepts `--json` for machine-readable output. Errors exit with code 1.

| Command | What it does |
|---|---|
| `wf init [--agency --name --email --phone --booking --showcase "url, url" --country]` | Creates `~/WiseFunnel` and saves your agency details. Safe to run again to change them. |
| `wf providers` | Which senders are set up (Resend, Twilio, ElevenLabs, Google Places) and which keys are missing. |
| `wf status` | Checks Node, the workspace, your details, templates and skills. Each failed check names its fix. |
| `wf add --name … [--city --niche --website --phone --email --address --rating --reviews --services --hours --about --maps --source]` | Adds one business. Refuses duplicates (same name and city). |
| `wf find --niche … --city … [--limit 20]` | Searches Google Places with your `GOOGLE_PLACES_API_KEY` and adds new businesses. |
| `wf icp [set --niches --cities --min-rating --min-reviews --max-score]` | Your ideal client. |
| `wf fit [all\|id]` | Scores each business 0–100 against your ideal client, with reasons. |
| `wf import <file.csv>` | Adds many. Columns: name, niche/category, city, address, website/url, phone, email, rating, reviews, services, hours, maps. |
| `wf update <id> --field value …` | Fixes or adds details (same flags as `add`, plus `--tagline`, `--owner` and `--site-url` for a hosted demo). |
| `wf list [--stage <stage>]` | The pipeline as a table. |
| `wf show <id>` | One business with its audit, demo site and notes. IDs can be shortened to any unique prefix. |
| `wf audit <id \| all \| url>` | Scores a home page 0–100 on ten checks. `all` checks every business not yet audited, or that could not be read last time. |
| `wf templates` | Lists site templates and the niches each one fits. |
| `wf build <id> [--template name]` | Writes a one-file demo site to `~/WiseFunnel/sites/<id>/index.html`. |
| `wf draft <id> --channel email\|sms\|call --body "…" [--subject "…" --to … --body-file f.txt]` | Saves a message as **pending** and lists any problems (length, opt-out, signature, placeholders, promises). `\n` in `--body` becomes a new line. |
| `wf outbox [--all]` | Drafts waiting for approval (or every draft). |
| `wf approve <draft> [--by name] [--send] [--dry-run]` | Marks a clean draft approved and prints a `mailto:` or `sms:` link; `--send` sends it through your provider. Refuses drafts with problems unless `--force`. |
| `wf send <draft> [--dry-run]` | Sends an approved draft through Resend, Twilio or ElevenLabs. Refuses an email address that is made up or whose domain receives no email. |
| `wf reject <draft> [reason]` | Throws a draft away. |
| `wf sent <draft>` | Logs that you sent it; the business moves to Contacted. |
| `wf stage <id> <stage>` | New, Audited, Demo built, Contacted, Replied, Meeting, Proposal, Won, Lost. |
| `wf note <id> "text"` | Adds a dated note. |
| `wf due [--days n]` | Follow-ups due now (or within n days): touches on day 3, 7 and 14, then stop. |
| `wf sequences` | Lists sequences (built-in and yours in `~/WiseFunnel/sequences`). |
| `wf enroll <id\|all> [--sequence default] [--min-fit 60] [--start date]` | Starts a sequence. Skips do-not-contact and businesses with no way to reach them. |
| `wf run [--dry-run] [--any-time] [--now date]` | One tick: drafts or sends every step that is due, within hours and daily limits, and stops sequences that got a reply. An email step to an address that cannot receive email is skipped. |
| `wf autopilot [on --accept-responsibility \| off \| set --hours 9-17 --cap-email 40 --cap-sms 20 --cap-call 15]` | Whether `wf run` sends by itself. Off by default. |
| `wf reply <id> --intent interested\|question\|not-now\|stop [--text …]` | Records a reply and stops the sequence. `stop` adds them to do-not-contact. |
| `wf meeting <id> --at "YYYY-MM-DD HH:MM" [--minutes 30]` | Stage Meeting, sequence stopped, calendar file in the outbox. |
| `wf calls sync` | Reads finished AI calls back from ElevenLabs: length, result, summary. |
| `wf services [set <key> --setup --monthly --label --pitch]` | What you sell and for how much. Example prices until you set yours. |
| `wf costs [set <action> <usd>]` | What each action costs you; the total for one business. |
| `wf offer <id> <service…> [--setup --monthly] \| --suggest` | Opens deals. `--suggest` picks services from the business's gaps. |
| `wf won <id> [service…]` · `wf lost <id> [service…]` | Closes deals. Won lists what else to offer the client. |
| `wf dashboard` | Writes `~/WiseFunnel/dashboard.html`: the pipeline board with values. |
| `wf showcase` | Your portfolio links and sites made with WiseFunnel. |
| `wf dnc <email\|phone>` | Adds to the do-not-contact list and cancels pending drafts to it. Permanent. |
| `wf report` | Pipeline by stage, messages sent, open pipeline, weighted forecast, recurring revenue, setup fees won, spent. |
| `wf skills install [--host claude\|codex\|cursor\|antigravity\|gemini] [--dir path]` | Copies the skills where your agent reads them. |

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

A site that blocks automated visits gets no score: it is marked unread, and nothing is said about it in a message. When a page is drawn by JavaScript, the checks that cannot be made from its code (tap-to-call, form, headline, business data) show `?` and cost no points.

## Forecast odds

The weighted forecast multiplies each open deal's first-year value (setup + 12 × monthly) by the odds of its stage: New 2%, Audited 3%, Demo built 5%, Contacted 8%, Replied 20%, Meeting 40%, Proposal 60%. More services for a client you already have count at 30%.
