# Contributing

Thanks for helping. WiseFunnel Agent stays small on purpose: one CLI with no dependencies, plain-Markdown skills and one-file templates.

## Good first contributions

- **A new niche template** in `templates/<name>/` (`index.html` + `template.json`). Rules: one file, no external scripts or fonts, every section that needs data wrapped in `{{#field}}…{{/field}}`, nothing invented (no fake reviews, prices or photos), a working tap-to-call and form, the demo bar at the top.
- **A better skill.** Skills are Markdown in `skills/<name>/SKILL.md`. Keep the front matter `description` specific: it decides when an agent loads the skill.
- **A new audit check** in `lib/audit.mjs`, with a test, and points rebalanced so the total stays 100.
- **Support for another agent host** in `wf skills install`.

## Before a pull request

```sh
npm test          # node --test, no install needed
node bin/wf.mjs help
```

Keep the CLI at zero dependencies and Node 18+. Write user-facing text in plain English an owner of a small business understands.

By contributing you agree your work is released under the MIT licence.
