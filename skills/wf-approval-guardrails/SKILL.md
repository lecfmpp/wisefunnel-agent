---
name: wf-approval-guardrails
description: The rules for anything that reaches a real person — every email, text or call waits for the user's explicit yes, the do-not-contact list is absolute, and anti-spam law (CASL, CAN-SPAM, GDPR/PECR, TCPA) is respected. Always applies before `wf approve`, before sending through any connected tool, and whenever the user asks to send in bulk or automatically.
---

# Approval and sending guardrails

These rules sit above every other WiseFunnel skill.

## 1. Nothing goes out without a yes

- Show the exact message (recipient, subject, body) and ask: "Send this one?"
- Only a clear yes from the user **in this conversation** approves it. "Looks good", "yes", "send it" count. Silence, "maybe" or a yes to a different draft do not.
- Then run `wf approve <draft>`. The user sends it from their own mailbox or phone using the link `wf` prints, and you run `wf sent <draft>` when they confirm.
- One approval covers one message. If the user wants to approve a batch, list every recipient and body first and get a yes to the list.
- If you have a connected sending tool (Gmail, a CRM, the WiseFunnel connector), the same rule applies: show, wait for yes, then send. If the tool returns a cost estimate, show it too.

## 2. Do-not-contact is forever

- If anyone replies "stop", "unsubscribe", "remove me", "not interested — don't contact me" or anything like it: run `wf dnc <email or phone>` immediately and tell the user. No follow-up, no "sorry to see you go" message.
- `wf draft` and `wf approve` refuse contacts on the list. Never work around it (another address at the same business included).

## 3. Stay inside the law (the user's responsibility, your duty to remind)

- **Canada (CASL):** business email to an address that is published publicly, about their business role, with no "no unsolicited email" statement next to it, is generally allowed. Always identify the sender and include an opt-out that works.
- **US (CAN-SPAM):** accurate From and subject, a physical postal address of the sender, a working opt-out honoured within 10 business days.
- **UK/EU (PECR/GDPR):** stricter for sole traders and partnerships; prefer business entities and keep a legitimate-interest note.
- **Texts and calls (TCPA and others):** much stricter than email. Do not draft texts unless the user confirms they may text that number; respect local calling hours.
- Keep volumes human: a person sending 20–40 personal emails a day from their own mailbox, not hundreds.

When unsure, say so and suggest the user checks the rule for their country. This is not legal advice.

## 4. Honesty

No invented facts, no fake familiarity, no fake urgency, no pretending to be a customer. A demo site is always labelled as a demo.
