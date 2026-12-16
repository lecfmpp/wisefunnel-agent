# Release notes

## Unreleased

- `wf skills install` for Codex, Cursor and Gemini CLI now copies to `~/.agents/skills`, the folder they share. If you
  installed with 0.2.0, the command points out older copies to delete.
- New `--host antigravity`, for Google's Antigravity CLI, which replaced Gemini CLI on personal plans.
- `wf status` finds the skills for every supported agent, not only Claude Code and Codex.

## 0.2.0 · 15 December 2026

**Your marketing agency, on autopilot.**

- Sequences of email, text and AI calls (`wf enroll`, `wf run`), six touches over 12 days by default, stopped on reply.
- Autopilot, off by default (`wf autopilot on --accept-responsibility`), with message checks, working hours, daily
  limits per channel and do-not-contact.
- AI calls through ElevenLabs, opening with an honest AI disclosure; results read back with `wf calls sync`.
- Fit scores against your ideal client (`wf icp`, `wf fit`).
- Money: services with setup and monthly prices (`wf services`), cost per action (`wf costs`), upsell suggestions per
  client (`wf offer --suggest`), and a pipeline dashboard (`wf dashboard`).
- Replies and meetings (`wf reply`, `wf meeting`) with calendar files.
- Skills for Claude Code, Codex, Cursor and Gemini CLI (`wf skills install --host …`), a Claude Code plugin, and the
  `wf-wisefunnel-connector` skill for Claude chat.
- A 70-second walkthrough video, built as code with HyperFrames.

## 0.1.0 · 15 December 2026

First public version: find businesses, audit their websites, build a one-file demo site, draft outreach that waits
for your yes.
