---
name: wf-autopilot
description: Runs outreach on its own — enrolls businesses in a sequence of emails, texts and AI calls, runs what is due with `wf run`, and sets working hours, daily limits and providers (Resend, Twilio, ElevenLabs). Use when the user asks to "put them in a sequence", "run today's sends", "automate the follow-ups", "turn on autopilot", or "what goes out today".
---

# Autopilot outreach

## The sequence

`wf sequences` lists them. The built-in `default` is six touches over 12 days: day 0 email, day 1 AI call, day 2 text, day 5 email, day 8 AI call, day 12 last email. It stops the moment a business replies, books, or says stop. It mentions a site draft only when the business has a link to one (`wf update <id> --site-url …`), so build and host the draft first when you can. To change words or timing, copy `sequences/default.json` into `~/WiseFunnel/sequences/`, edit it, and enroll with `--sequence <name>`. Variables: `{{name}} {{greeting}} {{finding}} {{upsell}} {{siteUrl}} {{booking}} {{yourName}} {{agency}}`.

## Enroll and run

```sh
wf enroll all --min-fit 60      # or one: wf enroll <id>
wf run --dry-run                # what would happen now, nothing sent
wf run                          # do what is due
```

`wf run` is one tick. Each business due gets its next step: it is drafted, checked, and then either waits in `wf outbox` (autopilot off) or is sent (autopilot on). Show the user the result table and the outbox.

To run every working hour, the user can schedule it: a cron line (`0 9-16 * * 1-5 wf run`), Claude Code's `/loop 1h wf run`, or a scheduled task. Set it up only when they ask.

## Senders (`wf providers`)

| Channel | Provider | Keys in `~/WiseFunnel/.env` |
|---|---|---|
| email | Resend | `RESEND_API_KEY`, `WF_FROM_EMAIL` ("Sam <sam@yourdomain.com>") |
| text | Twilio | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` |
| AI call | ElevenLabs | `ELEVENLABS_API_KEY`, `ELEVENLABS_AGENT_ID`, `ELEVENLABS_PHONE_NUMBER_ID` (see `wf-ai-caller`) |

Never ask the user to paste a key into the chat. Tell them which file to put it in. With no keys, autopilot still drafts everything and the user sends from their own mailbox and phone.

## Settings

```sh
wf autopilot                       # status
wf autopilot set --hours 9-17 --cap-email 40 --cap-sms 20 --cap-call 15
wf autopilot on --accept-responsibility   # only when the user asks, see wf-approval-guardrails
wf autopilot off
```

## Staying out of spam

- `wf` skips made-up addresses and domains that receive no email, and says so in the result. Find the right address and save it with `wf update <id> --email …`.
- That check cannot tell whether the mailbox itself exists. If a message bounces, do not write to that address again.
- Keep the first email plain: no pictures, no attachments, one link at most.
- Send from a domain with SPF, DKIM and DMARC set up (Resend shows the records to add).

Keep volumes human. A new sending domain should start at 20–30 emails a day and grow slowly.
