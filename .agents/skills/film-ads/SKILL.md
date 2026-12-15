---
name: film-ads
description: Research Meta film-gift ad creative, produce original seasonal image and copy variants, or map campaign links to the quiz.
---
# Film Ads

Read docs/research.md and docs/ads.md from the project root. Treat the ad IDs as dated observations. For a new audit record advertiser, distinct ID, start date, reuse count, hook, format, offer, route and unknowns. Never treat impression sorting or longevity as evidence of profitability.

Choose role-specific details and one plain offer per role. Edit angles in campaigns/<slug>.json, art.js for visuals and scripts/ads.js for layout. Run npm run ads. Review ads/index.html and ads/creative.csv. Verify text fit and placement crops, date consistency and role-specific first question. Check that URL tags contain no personal information and indicate whether links are local. Distinguish drafts from published work. External ad spend or posting requires explicit authorisation.

Read docs/walkthrough.md to connect an ad to the first relevant answer and preview. Start from creative/formats.json. Choose a scene, memory, label, contrast, reaction or name treatment. Identify the buyer, an observable detail, the intended emotional response and one metric to test. Generate original art without text from the brief, then set creative overrides in the campaign. Keep labels and lettering editable in scripts/formats.js. Use fictional names. Avoid presenting synthetic reactions as reviews. Ensure the promised style matches what the buyer can receive.

Export both crops with npm run ads. Check ads/formats/index.html and manifest.json for each variant. Review primary and shortPrimary, overlay, supporting line, headline, action, destination and expiry. Verify face and prop crops at phone size and test the landing link with Back. Run npm test. Hand off both galleries, copy sheets, editable sources and one experiment that isolates a single change. Do not infer winners from reuse counts.
