---
name: wf-demo-site
description: Builds a one-file demo website for a prospect from a niche template (trades, beauty, food) with `wf build`, using only the business's real details, then helps share it as a link. Use when the user asks to build, mock up or make a demo or sample website for a business, "show them what their site could look like", or to host the demo.
---

# Build a demo website

The pitch that works best is "I already built it — want to see?" This skill makes that true in under a minute.

## 1. Fill the real details first

A demo is only as good as its facts. Before building, make sure the business record has what you can find publicly (`wf show <id>`):

- services they list on their Google profile or old site → `--services`
- hours, address, phone, rating and review count (only if seen on a public page)

Add or fix details with `wf update <id> --services "a, b" --hours "Mon–Fri 8–6" --tagline "…"`. **Never invent** services, reviews, prices, awards, years in business or photos. Templates hide any section with no data.

## 2. Build

```sh
wf templates                    # trades, beauty, food
wf build <id>                   # picks the template from the niche
wf build <id> --template beauty # or choose one
```

The file is written to `~/WiseFunnel/sites/<id>/index.html`. A thin bar on top says it is a demo made for them, so nobody mistakes it for their real site.

## 3. Check it

Open it for the user and look at it yourself if you can (a browser tool or a screenshot). Check the phone number, the business name spelling and the city. Ask: "Does this look right to send?"

## 4. Share it as a link (only when the user asks)

Free options, simplest first — the user does this, or approves you doing it:

- **Netlify Drop:** drag the `sites/<id>` folder onto app.netlify.com/drop → instant URL.
- **GitHub Pages / Cloudflare Pages / Vercel** if they already use one.
- **WiseFunnel** (optional): the connector's `wisefunnel_build_websites` makes a hosted site per business from WiseFunnel's niche templates.

Use a neutral URL (no "fake" or "demo-for-x" in it). Then `wf note <id> "demo: <url>"` so the outreach can link it.
