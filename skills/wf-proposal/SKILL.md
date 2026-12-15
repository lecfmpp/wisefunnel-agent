---
name: wf-proposal
description: Writes a one-page website proposal for a local business that showed interest — the problems found in the audit, what the new site includes, timeline, the user's own prices and next step — as a clean HTML or Markdown file saved next to the demo. Use when the user asks for a proposal, quote, estimate, pricing page or "what do I send them after the call".
---

# One-page proposal

## Before writing, ask for what you do not know

- The user's prices. **Never invent pricing.** Offer a simple structure for them to fill: a one-time build fee, an optional monthly plan (hosting, edits, reports), and what each includes.
- Anything promised on the call (extra pages, booking, photos).

## Structure (fits on one page)

1. **Title:** "A new website for <Business>" · date · prepared by <agency>
2. **What we found** — 3 audit findings in owner language (`wf show <id>`)
3. **What you get** — pages, tap-to-call, quote/booking form, Google-ready setup, mobile-first, the demo link
4. **Timeline** — e.g. live in 7 days after content is confirmed (only what the user can actually deliver)
5. **Investment** — the user's prices, plainly, with what is and is not included
6. **Next step** — one action: "Reply yes and I'll send the invoice and a 10-minute content checklist."

Save it as `~/WiseFunnel/sites/<id>/proposal.html` (simple, printable, uses the same colours as the demo) and tell the user the path. Then `wf stage <id> Proposal`. The proposal email is a draft like any other: it waits for approval.
