---
name: wf-outreach-writer
description: Writes short, specific first messages and follow-ups to local business owners — email, text (SMS) and cold-call scripts — from the audit findings and the demo site, then saves each as a draft with `wf draft` so it waits for approval. Use when the user asks to write outreach, a cold email, a text, a call script, a follow-up, or "what should I say to them".
---

# Write the outreach

Every message is saved as a draft and **waits for the user's yes** (see `wf-approval-guardrails`). You never send.

## The shape of a first email (under 120 words)

1. **One specific observation** from the audit, in owner language. Not a compliment, not a pitch.
2. **What you did about it:** "I built a free demo of a fixed version."
3. **A tiny ask:** "Want the link?" — not "book a call".
4. **Sign-off** with the user's real name and agency, and an opt-out line.

Plain text only: no pictures or attachments in a first email, and one link at most. Say "I built" only when the demo exists.

Example (sample business):

```text
Subject: Sample Plumbing's site on phones

Hi —

I was looking for a plumber in Kitchener and found Sample Plumbing. On a phone,
your site has no button to tap and call, and no quote form, so late-night
visitors have no way to reach you.

I put together a free demo of a version that fixes both. Want the link?

Sam, Northlight Marketing
Reply "stop" and I won't write again.
```

## Text (SMS): under 300 characters

`Hi, it's Sam from Northlight Marketing. Built a free demo website for Sample Plumbing that fixes tap-to-call on phones — want the link? Reply STOP to opt out.`

Texting businesses has stricter rules in many places (consent, quiet hours). Only draft texts when the user confirms they may text that number.

## Call script: under 200 words

Opener (who you are, why them, permission to continue) → the one finding → the demo → ask for an email to send the link → if no, thank them and note it. Write it as short spoken lines.

## Follow-ups (`wf due` lists who is due)

- Touch 2, day 3: one line, new angle ("the demo is still up: <link>").
- Touch 3, day 7: a different finding or a small win they get even without you.
- Touch 4, day 14: close the loop politely. Then `wf stage <id> Lost`.

## Save it

```sh
wf draft <id> --channel email --subject "…" --body "line one\n\nline two"
wf draft <id> --channel sms --body "…"
wf draft <id> --channel call --body "…"
```

`wf draft` checks length, opt-out line, signature, placeholders and promises. Fix every `!` it prints before asking for approval. Write in the user's language and spelling (Canadian English by default: "colour", "neighbour").

## Never

- Say a business has no website because the field is empty. Empty means nobody saved one. Search for it first: if they have a site, save it with `wf update <id> --website …` and audit it; if you cannot check, ask the user or open with something you did verify.
- Claim you are a customer, a neighbour or Google.
- Promise rankings, "guaranteed leads" or results.
- Mention competitors by name or shame the business.
- Use a fake "Re:" or "Fwd:" subject.
