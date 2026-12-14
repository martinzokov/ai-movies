# Buyer, operator and recipient journeys

The reference evidence lives in [research](research.md). The following screens and state transitions are our design assumptions. The local studio deliberately compresses fulfilment and uses synthetic media. All personal data should be fictional.

## Screen contract

| Entry and intent | What the buyer does | Response, validation and recovery |
|---|---|---|
| Home at /?c=birthday | Inspect the example, process, pricing and FAQ, switch campaign or start. | Twelve-second sample plays with music. A saved order on this browser exposes a return link for that occasion. |
| Ad at /?c=christmas&for=child#make | See a question about their child. | An eligible role skips step one. Back changes recipient. Unknown campaign falls back to birthday and unknown role to the picker. Only a short creative ID is saved at preview. |
| 1 Recipient | Select partner, child, friend, family or other. | Changing roles resets the three branch answers. A deep link can start at step 2. Occasion comes from the campaign. |
| 2–4 Partner | Time together → first meeting → detail they noticed. | Pick a suggestion to advance or write a custom answer. Each answer is required and limited to 70 characters. |
| 2–4 Child | Age band → world → companion. | Adult buyer supplies a story. No date of birth requested. Music download replaces the adult letter. |
| 2–4 Other roles | Connection → location → memorable trait. | Same three fields map into the common story format. |
| 5 Cast | Enter 1–4 names, up to 20 characters each. | First two included. Additional names increase the quote. Remove to reverse. |
| 6 Story | Give one visual memory and a dedication. | 110 and 90 characters respectively. Both appear in the proposed script. |
| 7 Photos and rights | Optionally select one JPEG, PNG or WebP per star. Confirm adult authority and relevant permissions. | Client limits 2 MB each. Server decodes, resizes and re-encodes to 180 px. Invalid input returns to editing. Unsubmitted file selections can be lost on Back. |
| 8 Contact | Enter fictional email for a simulated inbox. | POST /preview creates a private order URL, poster and inbox entry. Before this point a refresh loses progress. The preview URL is saved in this browser. |
| Offer | Inspect poster, choose duration and eligible extras. | Both extras trigger a bundle, never a second charge. Changing answers in the same session creates a fresh preview. Quote uses a snapshot of the campaign. |
| Checkout | Test a decline, cancellation or success. | Demo decline and cancel leave the preview intact. A successful test payment creates one receipt and one script email in the local inbox. |
| Review | Edit 2–10 scenes of 120 characters or fewer each. Supply letter if purchased. Save or approve. | Approval starts one render. No automatic approval. Demo review is immediate and the worker adds one reminder after 12 hours if still waiting. |
| Production | Watch status or return by link. | A single local worker generates title, scenes, closing text and score. Restart requeues interrupted rendering. On failure the buyer can retry without repaying. |
| Buyer library | Play or save MP4, poster and paid files. Copy separate surprise link. | Book includes one page per card. MP3 contains the instrumental score. Closing letter is embedded in the video. Replacing a gift URL revokes the old one. |
| Recipient | Open #gift/… from the buyer and press play. | Bearer access to the title and movie only. No email, checkout, order controls or separate extras. A viewer can save the video. Local links require this computer. |
| Support | Simulate full refund during review, rendering or after delivery. | Refund invalidates hosted media and gift access and creates a notice. Files remain on local disk. No reversal of already downloaded copies. |

## State machine and money

```mermaid
stateDiagram-v2
    [*] --> preview
    preview --> preview: cancel or decline in demo
    preview --> starting: Stripe test
    starting --> pending: checkout created
    starting --> preview: creation failed
    pending --> preview: expired or async failure
    pending --> review: signed matching paid event
    preview --> review: simulated success
    review --> review: save corrections
    review --> queued: approve
    queued --> rendering: worker
    rendering --> ready: files complete
    rendering --> failed: renderer error
    failed --> queued: retry
    ready --> ready: replace gift URL
    ready --> refunded: demo refund
    review --> refunded: demo refund
    queued --> refunded: demo refund
    rendering --> refunded: demo refund
    failed --> refunded: demo refund
```

The browser selects a tier index and eligible product codes. The server calculates in minor units. For example, a 90-second film with three stars and a child bundle is $49.90 + $4.90 + $21.90 = $76.70. Both adult and child bundles are original demo offers. Config rejects bundles that would cost more than either pair. Stripe receives a single line with a computed total, product description and opaque order ID. No saved cards, subscription, tax calculation, real refund or live credentials.

In test Checkout, leaving Stripe returns to pending. Resume that same session until payment or a signed expiry or failure. A redirect alone never marks it paid. Verify the raw webhook signature, test flag, mapped session, payment mode, amount, currency and paid status. Duplicates after transition do nothing. See [Stripe fulfilment](https://docs.stripe.com/checkout/fulfillment.md?ui=full-page) and [signature verification](https://docs.stripe.com/webhooks/signature). Tests exercise signed local fixtures, not the Stripe network.

## Production handoff assumptions

1. **Before traffic** set merchant, territories, currencies, refund and cancellation terms, taxes, rights, privacy disclosures, separate optional advertising choices, support and data retention. Use reviewed policy copy and authentic media. Remove demo controls and unrestricted campaign switching where each brand has its own domain.
2. **Private data** replace local bearer storage with scoped sessions and expiring one-use email links. Redact paths and tokens in logs. Use isolated private storage, renewable media URLs, rate limits, validated uploads and deletion jobs. Obtain separate permission for marketing reuse. Never put names, stories, child attributes, photos or order links in analytics.
3. **Checkout reliability** reserve a durable attempt ID before contacting the provider. Reuse across timeouts. Reconcile a crashed starting state against the provider before another payment. Persist event IDs, use transactional transitions, handle delayed events and investigate duplicate charges. The local single-process worker assumes one server and can require manual recovery if interrupted during session creation.
4. **Real production** after payment, generate script and style frames from the approved inputs. Send a review link. Return corrections as versioned drafts. Bind approval to exact script, letter and character sheets. Reject stale approvals. Schedule scene renders, narration, music and licensed assets against the approved running time. Run playback, spelling, likeness, moderation, duration, audio and entitlement checks before release. Use idempotent jobs by order, version and asset. Retry transient failures twice, then surface to an operator. Never send an incomplete package.
5. **Deadlines** calculate the last safe order from gift time minus review allowance, capacity-adjusted render time, QA and recovery buffer. Publish only when measured capacity supports it. State the buyer approval cutoff. If missed, revise ETA and offer human support. The demo hides expired home copy but cannot stop published ads.
6. **Messaging** replace the local inbox with a transactional outbox. Deduplicate by order, template and revision. Send preview, receipt, review with first frames, reminder only while waiting, approval and ETA, delay notice, completed library and support notices. Retry bounced delivery only after checking the address. Verify ownership before changing email and revoke previous links. Suppress reminders after refund. Keep marketing permissions separate.
7. **Aftercare** verify buyer, order and payment status. For mistakes request timestamp and intended correction. Reopen a revision, repeat approval when content changes, then replace the affected files without a second order. For a refund record reason if volunteered, adjudicate the applicable policy and original amount including extras, issue once, await provider confirmation and revoke access. Route conflicts and disputes to a human. For deletion revoke links, cancel jobs, purge assets and processor copies, preserve only required records and confirm completion.
