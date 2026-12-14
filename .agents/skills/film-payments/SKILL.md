---
name: film-payments
description: Configure one-time film pricing, entitlements, Stripe test Checkout, webhook reconciliation or refund behaviour in this project.
---
# Film Payments

Read docs/flows.md, public/model.js and server.js from the project root. Change tier prices and bundle in minor units per campaign. Price all eligible combinations including extra cast and forbid unknown and repeated options. Existing previews use their stored config.

Trace preview → checkout → review using the local simulator. Check a decline, retry, mismatched amount and currency, webhook replay, invalid signature, cancellation and entitlement gates with npm test. Hosted checkout is test-only. Verify using the official Stripe links in docs/flows.md before changing that adapter. Never advance fulfilment from the return URL. Keep provider identifiers and credentials private. Require an explicit separate request for live money movement. Report whether evidence came from fixtures or a connected sandbox.
