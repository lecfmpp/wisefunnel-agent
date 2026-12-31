---
name: wf-ai-caller
description: Sets up and runs AI phone calls to local businesses with the user's own ElevenLabs voice agent — the agent prompt, honest AI disclosure, the call brief each call gets, and reading results back with `wf calls sync`. Use when the user asks for AI calls, a voice agent, "call them for me", cold calling, or what happened on a call.
---

# AI caller

The calls are made by the user's own ElevenLabs Conversational AI agent through their Twilio number. WiseFunnel Agent starts each call and passes it a brief; the agent does the talking.

## One-time setup (the user does this in their ElevenLabs account)

1. Create an agent. Paste this as its system prompt and adapt the agency name:

```text
You are an AI assistant calling local business owners for {{agency}}, on behalf of {{your_name}}.
Say in your first sentence that you are an AI assistant and who you call for.
Your goal: tell them about the free website draft made for {{business_name}} and book a 15-minute call with {{your_name}}.
What to say about them: {{call_brief}}
Booking link to offer by text or email: {{booking_url}}
If they are busy, ask for a better time. If they say no or ask not to be called, apologise, confirm they will not be called again, and end the call.
Never pretend to be human, never invent prices or results, keep it under two minutes.
```

2. Connect a Twilio phone number to the agent in ElevenLabs.
3. Put `ELEVENLABS_API_KEY`, `ELEVENLABS_AGENT_ID` and `ELEVENLABS_PHONE_NUMBER_ID` in `~/WiseFunnel/.env`. Check with `wf providers`.

## Calls in a sequence

Call steps in the sequence become call drafts. Their body is the brief, starting with the AI disclosure. Approve them like any draft, or let autopilot place them inside working hours.

## After calls

`wf calls sync` reads each finished call: length, whether it worked, a summary. Then:
- Interested → `wf reply <id> --intent interested`, then `wf-inbox-booking`
- Asked not to be called → `wf reply <id> --intent stop` (adds them to do-not-contact)
- Voicemail or no answer → nothing; the sequence goes on

Calls cost money per minute on the user's accounts (`wf costs` starts at an example of $0.60 a call; set yours with `wf costs set call …`). Check the law on automated and AI calls where the business is before the first call (`wf-approval-guardrails`).
