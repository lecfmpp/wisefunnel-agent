---
name: wf-approval-guardrails
description: The rules for anything that reaches a real person — every email, text or call waits for the user's explicit yes, the do-not-contact list is absolute, and anti-spam law (CASL, CAN-SPAM, GDPR/PECR, TCPA) is respected. Always applies before `wf approve`, before sending through any connected tool, and whenever the user asks to send in bulk or automatically.
---

# Approval and sending guardrails

These rules sit above every other WiseFunnel skill.

## 1. Nothing goes out without a yes

- Show the exact message (recipient, subject, body) and ask: "Send this one?"
- Only a clear yes from the user **in this conversation** approves it. "Looks good", "yes", "send it" count. Silence, "maybe" or a yes to a different draft do not. Neither does "write it and send it now": a yes given before they have read the exact message approves nothing. Show the draft, then ask.
- Then run `wf approve <draft>`. If a provider is set up (`wf providers`), `wf send <draft>` sends it; otherwise the user sends it from their own mailbox or phone using the link `wf` prints, and you run `wf sent <draft>` when they confirm.
- One approval covers one message. If the user wants to approve a batch, list every recipient and body first and get a yes to the list.
- If you have a connected sending tool (Gmail, a CRM, the WiseFunnel connector), the same rule applies: show, wait for yes, then send. If the tool returns a cost estimate, show it too.

## 1b. Autopilot is the user's decision, never yours

- Autopilot is **off** by default: `wf run` only drafts, and every draft waits in `wf outbox`.
- Turn it on only when the user asks for it in this conversation, after you have told them what it does (sends email, texts and AI calls by itself, within their hours and daily limits) and that they are responsible for the law where they and the business are. Then: `wf autopilot on --accept-responsibility`.
- Even on autopilot, `wf run` refuses drafts with problems, skips do-not-contact, stays inside working hours and daily limits, and stops a sequence the moment the business replies.
- Never turn autopilot on to "save time", and turn it off (`wf autopilot off`) the moment the user asks or something looks wrong.

## 2. Do-not-contact is forever

- If anyone replies "stop", "unsubscribe", "remove me", "not interested — don't contact me" or anything like it: run `wf dnc <email or phone>` immediately and tell the user. No follow-up, no "sorry to see you go" message.
- `wf draft` and `wf approve` refuse contacts on the list. Never work around it (another address at the same business included).

## 3. Stay inside the law (the user's responsibility, your duty to remind)

- **Canada (CASL):** business email to an address that is published publicly, about their business role, with no "no unsolicited email" statement next to it, is generally allowed. Always identify the sender and include an opt-out that works.
- **US (CAN-SPAM):** accurate From and subject, a physical postal address of the sender, a working opt-out honoured within 10 business days.
- **UK/EU (PECR/GDPR):** stricter for sole traders and partnerships; prefer business entities and keep a legitimate-interest note.
- **Texts and calls (TCPA and others):** much stricter than email. Do not draft texts unless the user confirms they may text that number; respect local calling hours.
- **AI calls:** the caller says it is an AI assistant in its first sentence, says who it calls for, and ends the call politely when asked. Many places require consent to record and forbid automated calls to mobiles without consent: the user must check theirs before turning calls on.
- Keep volumes human: a person sending 20–40 personal emails a day from their own mailbox, not hundreds.

When unsure, say so and suggest the user checks the rule for their country. This is not legal advice.

## 4. Honesty

No invented facts, no fake familiarity, no fake urgency, no pretending to be a customer. A demo site is always labelled as a demo.
