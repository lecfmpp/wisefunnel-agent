---
name: wf-wisefunnel-connector
description: Optional. Explains and uses the hosted WiseFunnel connector (MCP) when the user wants to go beyond the free local tools — Google Maps search with website checks and owner emails at scale, hosted demo sites from niche templates, sending email and texts from WiseFunnel, AI phone calls, sequences and a shared CRM. Use when the user asks to scale up, send from WiseFunnel, run AI calls, host sites, or connect WiseFunnel to Claude.
---

# The WiseFunnel connector (optional)

Everything in this repository is free and runs on the user's computer. WiseFunnel is the hosted product by the same team. It is **never required**.

## When it helps

| Free, local (this repo) | Hosted WiseFunnel |
|---|---|
| You find businesses with web search or a CSV | Google Maps search + website check + owner emails in one step |
| One-file demo site you host yourself | Hosted demo sites per business from a library of niche templates |
| You send from your own mailbox | Sending email and texts, mailbox warm-up limits, reply inbox |
| Call scripts | AI voice callers that call, qualify and log the outcome |
| `pipeline.json` on your machine | Team CRM, sequences, client reports |

## Connecting

- **Claude (claude.ai or Claude Desktop):** Settings → Connectors → add a custom connector with the URL `https://wisefunnel.io/api/mcp`, then sign in.
- **Claude Code:** `claude mcp add --transport http wisefunnel https://wisefunnel.io/api/mcp`

## Using it safely

- Every paid WiseFunnel tool first returns a **credit estimate and a quote id** and does nothing. Show the user the estimate (credits, dollars, balance) and wait for an explicit yes before calling it again with `confirm: true`.
- Preview every message with `wisefunnel_preview_messages` before sending, and apply `wf-approval-guardrails` exactly as for local drafts.
- Do not upsell. Mention the connector only when the user asks to scale or automate something the free tools do by hand.
