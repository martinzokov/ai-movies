# Lantern Films

A local starter for personalised film gifts. Three campaigns share one storefront, branching questionnaire, pricing engine, test checkout, script editor, render queue, buyer library, viewing links and ad builder. The brand, sample stories and offers are examples.

[Buyer flows and production handoff](docs/flows.md) · [Reference audit with 18 linked ads](docs/research.md) · [Ad playbook](docs/ads.md) · [Creative gallery](ads/index.html) · [Sample film](public/samples/birthday.mp4)

## Try the product

Open [Preview.html](Preview.html) directly for a self-contained walkthrough from the landing page to sample delivery. It uses in-memory answers and a pre-rendered sample. Reload to reset. Run the full server below for personalised files, inbox persistence and share links. Regenerate the offline preview with `npm run build` after changing UI, configuration or media.

Use Node 24+, FFmpeg with libx264, AAC and MP3 encoding, and ffprobe. Run from this directory. Generated samples and draft ads are included.

```sh
npm ci
npm start
```

- [Birthday](http://127.0.0.1:4317/?c=birthday) · [Anniversary](http://127.0.0.1:4317/?c=anniversary) · [Christmas](http://127.0.0.1:4317/?c=christmas)
- [Child ad entry](http://127.0.0.1:4317/?c=birthday&for=child&utm_content=birthday_child_detail_1350#make) · [Ad gallery](http://127.0.0.1:4317/ads/)
- Pick a recipient, use fictional answers and an example.com address, skip photos if desired, preview, choose extras, simulate a payment and approve the script. Download from the finished order. Open the separate gift link, then replace it to test revocation. The demo inbox is on the buyer page.
- The server binds only to 127.0.0.1. Use that hostname for origin checks. PORT changes the listener. Use SITE_URL when regenerating links for a different origin.

## Make a new site

```sh
npm run new -- graduation "Graduation" birthday
# Adapt campaigns/graduation.json, then regenerate media
npm run build
npm test
```

Restart the process and open [the new campaign](http://127.0.0.1:4317/?c=graduation). The generator refuses overwrite. Use a lowercase slug, original sample title and two lines, three sky colours, an accent, three audience hooks, and a coherent two-decimal currency price list. Locale handles formatting. Interface copy is English. Optional deadline is an ISO timestamp with offset and delivery is the customer-facing occasion date. Keep both null until service capacity is verified. Links in the gallery use the server root. To add an entirely different art direction change art.js. Keep shared changes backward compatible.

- `npm run samples` regenerates all twelve-second films with the same renderer as paid simulations.
- `npm run ads` rebuilds draft PNGs, gallery and CSV. Regeneration overwrites matching generated files. Store hand edits separately.
- `npm test` exercises form navigation in a DOM harness, server validation, a signed Stripe fixture, real local media generation and access controls. One deliberately failed render is logged in the recovery test.

## Project skills

Start with `$film-campaign Create a graduation gift site for UK buyers in GBP, with a keepsake book and parent-focused ads. Keep it local.`

Use [campaign](.agents/skills/film-campaign/SKILL.md), [storefront](.agents/skills/film-storefront/SKILL.md), [payments](.agents/skills/film-payments/SKILL.md), [delivery](.agents/skills/film-delivery/SKILL.md) or [ads](.agents/skills/film-ads/SKILL.md) individually. Keep the hidden .agents directory when copying this starter. Each skill expects this repository layout.

## Operating boundaries

Demo mode is the default. For an authorised Stripe sandbox, inject STRIPE_TEST_KEY and STRIPE_WEBHOOK_SECRET through the environment. Forward test checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed and checkout.session.expired events to POST /stripe using the matching signing secret. The server rejects live keys. The sandbox adapter has only been exercised with local signed fixtures. Refunds are simulated only in demo mode.

Use synthetic data. The unencrypted .studio directory contains order records, bearer links, photos and rendered output. Browser storage remembers the last owner URL per campaign. Neither expires automatically. Never distribute .studio, .env files or private order URLs. Local links are for same-machine testing. The local inbox sends no messages. Movies use illustrated captions and a generated instrumental score. AI likeness, narration, commercial hosting, policy review, email transport, real payments, monitoring and external ad publishing remain separate work. See [production handoff](docs/flows.md#production-handoff-assumptions).
