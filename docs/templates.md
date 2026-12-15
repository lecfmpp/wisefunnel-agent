# Site templates

| Template | Fits | Look |
|---|---|---|
| `trades` | plumbers, HVAC, electricians, roofers, landscapers, cleaners, movers, auto | Bold, phone-first, quote form beside the headline, sticky call button on phones |
| `beauty` | salons, spas, barbers, nails, clinics, dentists, fitness | Calm and editorial, booking-first, services as a menu |
| `food` | restaurants, cafés, bakeries, bars, caterers | Warm, hours and address up top, call-to-order |

Every template is **one HTML file** with inline CSS, no external fonts or scripts, so it opens offline and hosts anywhere.

## Honest by design

Templates only print what the business record holds. No rating? No stars. No services? No services section. A dark bar at the top says it is a demo made for that business, so nobody mistakes it for their live site.

## Template language

```text
{{name}}                 escaped value
{{{raw}}}                unescaped value
{{#field}} … {{/field}}  shown when the field has a value; repeats for lists ({{.}} is the item)
{{^field}} … {{/field}}  shown when the field is empty
```

Fields: `name niche city address phone phoneHref email hours tagline about services[].title hasServices rating reviews hasRating mapsUrl year agency demo`.

## Add your own

1. Copy a folder: `cp -r templates/trades templates/dental`
2. Edit `index.html` and `template.json` (`description` and the `niches` words that pick it).
3. `npm test` renders every template with minimal data and fails on leftover tags.
