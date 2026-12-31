# Security

WiseFunnel Agent runs on your computer and stores its data in `~/WiseFunnel` (or `WF_HOME`). It has no server and no telemetry, and it sends nothing to WiseFunnel.

**Your keys.** Provider keys are optional. They stay in `~/WiseFunnel/.env` or your environment, and each one is sent only to the provider it belongs to. Never commit that file or paste a key into a chat or an issue.

**Network requests**, each made only for the command that needs it:

- `wf audit` fetches the public home page of a website you ask it to check.
- `wf find` sends your search to Google Places.
- `wf send`, `wf approve --send` and `wf run` with autopilot on send messages through Resend, Twilio or ElevenLabs.
- `wf calls sync` reads finished calls from ElevenLabs.
- Before an email step or send, `wf` asks DNS whether the address's domain receives email.

To report a vulnerability, open a private security advisory on GitHub (Security → Report a vulnerability) instead of a public issue. We reply within five business days.
