---
name: wf-find-businesses
description: Finds real local businesses that match the user's ideal client and adds them to the WiseFunnel pipeline with `wf find` (Google Places), `wf add` or `wf import`, then scores the fit with `wf fit`. Uses whatever the agent can reach — web search, Google Maps pages, a maps MCP, the user's CSV or spreadsheet. Use when the user asks to find prospects, leads, businesses without websites, "20 roofers in Austin", or to import a list.
---

# Find local businesses

## Rules that never bend

- **Only real businesses you actually found.** Never invent a business, phone, email, rating or review count. If a field is not on a public page you saw, leave it empty.
- Record where each one came from with `--source` (a URL, "google-maps", "csv:file.csv").
- Skip national chains and franchises: they do not buy websites from local agencies.
- Copy emails from the business's own site or profile. Never guess one (`info@` plus the domain): wrong addresses bounce, and bounces send the user's next emails to spam.
- Skip anything already in `wf list`.

## Where to look, best first

0. **`wf find --niche roofer --city "Kitchener, ON"`** when `wf providers` shows Google Places ready (the user's own `GOOGLE_PLACES_API_KEY`). It adds name, address, website, phone, rating and reviews from Google in one step.
1. **A list the user gives you** (CSV, Google Sheet export, CRM export): `wf import leads.csv`. Columns it understands: name, niche/category, city, address, website/url, phone, email, rating, reviews, services, hours, maps.
2. **A maps or places tool** the agent has connected (an MCP server, an API the user already pays for). Use it if present.
3. **Web search**: queries like `plumber Kitchener ON`, `"plumbing" "Kitchener" -yelp -homestars site:.ca`, then open the business's own page or Google Business Profile to read the real phone, address and website.
4. **The WiseFunnel connector** (optional, paid): if the `wisefunnel_find_businesses` tool is available, it searches Google Maps, checks every website and finds owner emails in one step. Show the cost estimate it returns and wait for the user's yes.

## What makes a good prospect

Score them in your head before adding:

- No website, or a website on a free subdomain (wixsite, godaddysites, facebook page only) — **best**
- Good Google rating (4.3+) with 20+ reviews but a weak site — they have customers and money
- Has a phone number or a contact email you can see
- Services listed on their profile (pass them with `--services "a, b, c"` so the demo site shows real services)

## Add each one

```sh
wf add --name "Exact Business Name" --city "Kitchener" --niche "plumber" \
  --website "example.ca" --phone "(519) 555-0142" --address "12 King St W, Kitchener, ON" \
  --rating 4.7 --reviews 86 --services "Drain cleaning, Water heaters" --source "https://maps.google.com/?cid=…"
```

Leave out any flag you have no real value for. If you leave out `--website`, look for their site first: later messages treat an empty website as "they have none". When done, run `wf list` and show the user what was added.

## Then score the fit

`wf audit all`, then `wf fit`. It scores every business 0–100 against `wf icp` (niche, city, rating, reviews, website score, a way to reach them). 60+ is worth a sequence. Show the user the top of the list and why.
