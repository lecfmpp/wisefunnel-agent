---
name: wf-inbox-booking
description: Handles what happens when a business answers — reads the reply, records it with `wf reply`, stops the sequence, drafts the answer, and books the meeting with `wf meeting` (calendar file and pipeline stage). Use when the user pastes a reply, says "they answered", "book them for Tuesday", or asks who replied.
---

# Replies and meetings

## When a reply comes in

The user pastes it, forwards it, or you read it from a connected mailbox. Decide the intent and record it at once, so no automatic follow-up goes out after a reply:

| They said | Run |
|---|---|
| Yes / tell me more / a question | `wf reply <id> --intent interested --text "…"` |
| A time works for them | `wf reply …` then `wf meeting <id> --at "2026-12-18 10:00"` |
| Not now | `wf reply <id> --intent not-now` |
| Stop / remove me / angry | `wf reply <id> --intent stop` (do-not-contact, forever) |

## Answer them

Draft a short reply with `wf draft <id> --channel email …` that moves to a 15-minute call: offer two times or the booking link from `wf init --booking`. It waits for the user's yes like every message.

## The meeting

`wf meeting <id> --at "…"` sets the stage to Meeting, stops the sequence and writes a calendar file to `~/WiseFunnel/outbox/meeting-<id>.ics` the user can open to add it to their calendar.

Before the meeting: make sure the demo site is built and hosted (`wf-demo-site`), run `wf offer <id> --suggest` to line up what to offer, and prepare the proposal (`wf-proposal`).
