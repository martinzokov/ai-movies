---
name: film-campaign
description: Create or adapt a full occasion-based personalised movie storefront, offer, delivery and ad pack in this repository.
---
# Film Campaign

Start at the project root, three directories above this skill. Read README.md and docs/flows.md. For competitor questions use docs/research.md and preserve the distinction between observations, claims and experiments.

- Translate the brief into occasion, buyer, recipient, locale, benefit, sample, pricing and delivery capacity. Keep assumptions explicit. If no cutoff is supplied leave deadline and delivery null.
- Run npm run new -- slug "Occasion" [base] for a new site. Never reuse another site's expiry, proof or personal data. Adapt the resulting campaigns/slug.json. Use the sibling film-storefront, film-payments, film-delivery and film-ads instructions for their respective work. No need to change shared logic when the configuration suffices.
- Run npm run build and npm test. Inspect the new gallery and its deep links, plus one unrelated occasion for regressions. Provide the campaign URL, assets, assumptions and launch blockers. Local preparation does not include external launch or spend.

Read docs/walkthrough.md and docs/ads.md. Identify one buyer motivation and how the preview will demonstrate the promised outcome. Set creative overrides and optional reminderHours in campaign JSON. Review both ad galleries in both crops. Run npm run build before npm test so the portable walkthrough and ad manifests reflect the new campaign. Separate observed evidence, hypotheses and simulated delivery in the handoff.
