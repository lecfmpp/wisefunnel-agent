---
name: wf-wisefunnel-connector
description: Optional. Explains and uses the hosted WiseFunnel connector (MCP) when the user wants to go beyond the free local tools — business search with website checks and owner emails in one step, hosted demo sites from niche templates, email from their own connected mailbox, and a shared pipeline. Also says what is only in the WiseFunnel app (texts, AI calls, sequences). Use when the user asks to scale up, send from WiseFunnel, host sites, or connect WiseFunnel to Claude.
---

# The WiseFunnel connector (optional)

Everything in this repository is free and runs on the user's computer. WiseFunnel is the hosted product by the same team. It is **never required**.

## When it helps

| Free, local (this repo) | Connector, in Claude chat | Only in the WiseFunnel app |
|---|---|---|
| You find businesses with Google Places, web search or a CSV | Business search + website check + owner emails in one step | |
| One-file demo site you host yourself | Hosted demo site per business from a library of niche templates | |
| Email from your own mailbox or Resend | Email from the mailbox connected to WiseFunnel, up to 25 businesses at a time | Reply inbox, scheduled sends |
| Texts and AI calls with your own keys | | Texts (needs a phone number add-on) and AI voice callers |
| `wf enroll` and `wf run` | | Follow-up sequences |
| `pipeline.json` on your machine | Shared pipeline, campaigns, clients and their leads | Team seats, client reports |

When the user asks the connector for a text, an AI call or a sequence, say it is not part of it: they set it up and start it themselves in the app, or use `wf` with their own keys.

## Connecting

- **Claude (claude.ai or Claude Desktop):** Settings → Connectors → add a custom connector with the URL `https://wisefunnel.io/api/mcp`, then sign in.
- **Claude Code:** `claude mcp add --transport http wisefunnel https://wisefunnel.io/api/mcp`

## What the conversation looks like

Every WiseFunnel tool answers with a card in the chat: a title, a step-by-step timeline of what it did or will do, and links. Tools that spend credits, and every email send, first answer with an estimate card, and nothing runs until the user says yes. Keep your own reply short: what happened and the next step.

| Ask Claude | Tool | Card |
|---|---|---|
| "How many credits do I have?" | `wisefunnel_get_account`, `wisefunnel_credit_usage` | Plan, credits left, where they went |
| "Find 20 roofers in Kitchener and their emails" | `wisefunnel_find_businesses` → `wisefunnel_search_status` | Estimate, then the businesses saved to the Pipeline |
| "Who has no website?" | `wisefunnel_list_businesses`, `wisefunnel_get_business`, `wisefunnel_list_lists` | The matching businesses. One business also shows its history, with any email that was not sent and why |
| "Show me the website templates" | `wisefunnel_list_site_templates` | Every template and its cost |
| "Build them a site" | `wisefunnel_build_websites` → `wisefunnel_list_websites` | Estimate, then one hosted site per business |
| "Write to them" | `wisefunnel_preview_messages` → `wisefunnel_send_emails` | The exact emails and recipients, then the send |
| "How did the last send go?" | `wisefunnel_list_campaigns` | Past sends. Email from the user's own mailbox has no delivery or open numbers (`null`): that means not measured, not failed |
| "Move X to Won" | `wisefunnel_update_business` | Pipeline updated |
| "What leads did my clients get?" | `wisefunnel_list_clients`, `wisefunnel_list_leads` | Clients, and the leads from their sites and connected forms |

## Using it safely

- Every tool that spends credits first returns a **credit estimate and a quote id** and does nothing. Show the user the estimate and wait for an explicit yes before calling it again with the same arguments, `confirm: true` and that `quote_id`.
- Preview every email with `wisefunnel_preview_messages` before sending, and apply `wf-approval-guardrails` exactly as for local drafts.
- Before an email goes out, WiseFunnel checks the address at no cost. It skips addresses that look made up, whose domain receives no email, that bounced before or that the check finds invalid, plus anyone who unsubscribed, is already in conversation or was emailed in the last 30 days. Tell the user how many were skipped and why.
- Replies go back to the mailbox that sent the email. If several mailboxes are connected, the estimate names every address it may send from.
- Full tool list, costs and safety rules: https://wisefunnel.io/claude
- Do not upsell. Mention the connector only when the user asks to scale or automate something the free tools do by hand.
