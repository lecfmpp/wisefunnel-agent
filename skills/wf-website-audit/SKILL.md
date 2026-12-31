---
name: wf-website-audit
description: Audits a local business's website with `wf audit` (HTTPS, speed, mobile, Google title and description, tap-to-call, lead form or booking, headline, local business data, maintained footer) and explains the score in plain words an owner understands. Use when the user asks to check, score, audit or review a business website, or "why would they need a new site".
---

# Website audit

Run `wf audit <id>` for one business, `wf audit all` for every business not yet checked, or `wf audit https://site.com` for any URL. Add `--json` when you need the details.

## What the score means

| Score | Grade | What to pitch |
|---|---|---|
| – | – | **Could not be read:** the site blocks automated visits. Open it in a browser and look before you say anything about it. |
| 0 | F | **No website** on record. Search for one first. If there is none, it is the easiest pitch: "people who search for you cannot find you." |
| 5 | F | Site is down or erroring. Tell them — many owners do not know. |
| 1–54 | D–F | A new website. Lead with the one problem they will feel most. |
| 55–84 | B–C | A rebuild or a fix list. Lead with phones: tap-to-call and a form. |
| 85–100 | A | Do not pitch a website. Note it and move on (or pitch reviews, ads, SEO). |

## Turning findings into one sentence

Owners do not care about meta tags. Translate the **single biggest** finding:

- `No tap-to-call` → "On a phone, people can't tap to call you — they have to copy the number."
- `No form or booking` → "Someone visiting at 10 pm has no way to ask for a quote, so they go to the next result."
- `Not built for phones` → "On a phone the text is tiny, and most of your visitors are on phones."
- `Not secure` → "Chrome shows 'Not secure' next to your name before the page opens."
- `Footer year out of date` → "The footer still says 2019, which makes the business look closed."
- `No website` → "When someone searches 'plumber Kitchener', you're not there."

A finding marked `?` could not be told from the page's code. Look at the page before you mention it. Never tell an owner they have no booking or form without looking: many use a button to Squire, Booksy or Jobber.

Never exaggerate, never say a site is "terrible", and never claim a score is a Google ranking. The audit checks the home page only; say so if asked.

## Every gap is a service

`wf offer <id> --suggest` turns what the audit and the Google profile show into offers, priced from `wf services`: no or weak website → Website; few reviews → Google review growth; Google cannot read the site → Local SEO; a site that can take calls → Google Ads. Pitch one thing first (usually the website), and keep the rest for after they are a client.
