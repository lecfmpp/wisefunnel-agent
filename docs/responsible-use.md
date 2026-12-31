# Responsible use

WiseFunnel Agent helps a small agency reach the right local businesses with a useful, specific offer. It is built to make spam hard.

**What it does for you**

- **Autopilot is off by default.** Every message waits for your explicit yes. Turning it on needs `wf autopilot on --accept-responsibility`.
- Every draft is checked for an opt-out line, a signature, leftover placeholders and promises of results. Autopilot never sends a draft with a problem.
- Made-up addresses and domains that receive no email are never written to.
- The built-in messages say only what was checked: no website draft is mentioned without a link to it, and no gap is claimed on a site that could not be read.
- Autopilot sends only within your working hours and daily limits per channel (`wf autopilot set`).
- The do-not-contact list is permanent and checked on every draft, approval and send. `wf reply --intent stop` adds to it.
- A sequence stops the moment the business replies, books, or says stop.
- Every AI call starts by saying it is an AI assistant and who it is calling for, and the agent prompt in `wf-ai-caller` ends the call when asked.
- Templates never show invented reviews, prices or photos, and demo sites are labelled as drafts made for the business.

**What stays your responsibility**

- Following the law where you and the businesses are: CASL (Canada), CAN-SPAM (US), PECR and GDPR (UK/EU), and the rules for calls and texts. Those include the TCPA and state laws in the US, consent and calling hours, recording-consent laws, and rules on automated or AI voice calls. AI calls and texts to mobile numbers are regulated more strictly than email in many places.
- Contacting businesses through numbers and addresses they publish for business, honouring opt-outs at once, and identifying yourself.
- Keeping volumes human, and warming up a new sending domain slowly.

None of this is legal advice.

**Data.** Everything is stored in `~/WiseFunnel` on your computer. `wf audit` downloads only the public home page you ask it to check. Before an email, `wf` asks DNS whether the address's domain receives email. `wf find` sends your search to Google Places. Messages and calls go to the providers whose keys you set (Resend, Twilio, ElevenLabs), and only when you approve them or turn on autopilot. Your AI agent's own data policy applies to what you discuss with it.
