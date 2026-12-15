---
name: wf-pipeline
description: Runs the day-to-day of the agency pipeline with `wf list`, `wf due`, `wf stage`, `wf note` and `wf report` — what is due today, logging replies, moving deals through New, Audited, Demo built, Contacted, Replied, Meeting, Proposal, Won and Lost, and a weekly summary. Use when the user asks "what should I do today", "who replied", "move X to meeting", "how is my pipeline", or pastes a reply from a prospect.
---

# Run the pipeline

## "What should I do today?"

1. `wf due` — follow-ups that are due. Draft each with `wf-outreach-writer`.
2. `wf outbox` — drafts waiting for a yes.
3. `wf list --stage "Demo built"` — demos built but not yet pitched.
4. If fewer than 10 businesses are active, suggest finding more (`wf-find-businesses`).

Give the user a short list in that order, with how many minutes it should take.

## When a prospect replies

The user pastes or forwards the reply. Read it and decide:

| Reply | Do |
|---|---|
| Interested / asks a question | `wf stage <id> Replied`, draft a short answer that moves to a 15-minute call |
| Books or agrees to a call | `wf stage <id> Meeting`, `wf note <id> "call Thu 2pm"` |
| Asks for price | Draft a reply with the user's real starting price (from `wf init --price`); if none, ask the user. Offer the proposal (`wf-proposal`). |
| Not now | `wf note <id> "not now — try in 3 months"`, stage stays, no follow-up for now |
| Stop / unsubscribe / angry | `wf dnc <contact>` at once, `wf stage <id> Lost` |
| Out of office | `wf note`, follow up after their return date |

## Weekly

`wf report` — show the bar chart, then one insight (e.g. "every reply came from a business with no website — find more of those") and one next action.
