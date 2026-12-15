# Buyer, operator and recipient journeys

The reference evidence lives in [research](research.md) and [two observed paths](walkthrough.md). The following screens and state transitions are our design assumptions. The local studio deliberately compresses fulfilment and uses synthetic media. All personal data should be fictional.

## Screen contract

| Entry and intent | What the buyer does | Response, validation and recovery |
|---|---|---|
| Home at /?c=birthday | Inspect the example, process, pricing and FAQ, switch campaign or start. | Twelve-second sample plays with music. A saved order on this browser exposes a return link for that occasion. |
| Ad at /?c=christmas&for=child#make | Start with occasion for a child. | Valid roles skip the picker. Back can change recipient. Unknown campaigns fall back to birthday and unknown roles to the picker. The preview records the creative ID. |
| Recipient and occasion | Select partner, child, friend, family or other. Choose an occasion or write one. | Changing roles resets dependent fields. The campaign sets prices, visual theme and cutoff even if the story celebrates a different occasion. Progress counts the current branch. |
| Partner | Years → meeting → where → spark → turning point → funny event → detail → ritual → setting → ending. | Meeting through friends suggests dinner. Online suggests a message. Skipping the funny event removes its follow-up. A changed parent answer clears the dependent answer. |
| Child | Age band → world → interest → favourite → strength → moment → feeling → companion. | Animals opens choices such as dinosaurs. Courage asks for a specific moment. The adult can supply their own answer. No exact birth date needed. |
| Other roles | Connection → place → shared detail → feeling. | Use a suggestion or write a detail. Custom choices allow up to 50 characters. |
| Portraits | Select a JPEG, PNG or WebP for the lead and optionally a second for a partner story. Preview, replace or remove. | Maximum 2 MB each. Rights confirmation required. The server decodes and re-encodes at 180 px. Skip for a stand-in avatar. |
| Names and appearance | First names up to 20 characters each. Without a photo, confirm authority here and pick skin, hair and glasses. | The avatar changes immediately. It is a simple illustration. Uploaded photos stay portraits. |
| Additional cast | Child path names the companion or uses its type. Other paths allow extra people and an optional pet. | The pet opens an appearance field. Up to four people total. First two included, then a per-person charge. Pet and story companion are separate details. |
| Writing | Choose tone, use prompt chips, add memory and dedication or ask for a surprise. | The final feeling informs the ending. Names, settings and specific answers reappear in the opening and chapters. |
| Samples | Child can hear a score excerpt and add or decline the MP3. Both paths take pronunciation notes and show the character explanation. Child gets a paged book sample with an explicit choice. | No narration in this renderer. The book is based on the story cards. Early selections are editable in the offer. |
| Email ticket | Use fictional email. Choose whether to have reminders in the demo inbox. | No outbound messages. The personal ticket explains the free preview. |
| Length tickets | Choose the longest tier with both extras or a standard running time. | Standard tickets preserve the earlier choices. POST /preview creates a private order link, opening, poster and local inbox item. |
| Offer | Child sees order choices first. Others see the story first. Inspect chapters and change runtime, extras or bundle. | PDF plus child score or adult letter automatically gets bundle pricing. Review the cast surcharge and savings before checkout. Editing answers makes a fresh preview. |
| Return visit | Opt in to tab storage at the start. Resume or discard a draft after reload. | Drafts omit photos, email and permission. Reselect photos or reconfirm authority. After preview the full app remembers an owner link per campaign on that browser. |
| Checkout | Test a decline, cancellation or success. | Demo decline and cancel leave the preview intact. A successful test payment creates one receipt and one script email in the local inbox. |
| Review | Edit 2–10 scenes of 120 characters or fewer each. Supply letter if purchased. Save or approve. | Approval starts one render. No automatic approval. Demo review is immediate and the worker adds one reminder after 12 hours if still waiting. |
| Production | Watch status or return by link. | A single local worker generates title, scenes, closing text and score. Restart requeues interrupted rendering. On failure the buyer can retry without repaying. |
| Buyer library | Play or save MP4, poster and paid files. Copy separate surprise link. | Book includes one page per card. MP3 contains the instrumental score. Closing letter is embedded in the video. Replacing a gift URL revokes the old one. |
| Recipient | Open #gift/… from the buyer and press play. | Bearer access to the title and movie only. No email, checkout, order controls or separate extras. A viewer can save the video. Local links require this computer. |
| Support | Simulate full refund during review, rendering or after delivery. | Refund invalidates hosted media and gift access and creates a notice. Files remain on local disk. No reversal of already downloaded copies. |

## Recovery settings

The local worker checks opted-in preview orders. Set `reminderHours` in the campaign JSON to zero to three increasing positive hour offsets. The default is `[2, 24, 72]`. An empty array disables regular reminders. During the final 24 hours before a configured deadline, one cutoff notice replaces regular nudges. After downtime only the latest due notice is generated. Unsubscribe, leaving preview or a passed cutoff suppresses further acquisition nudges. The separate review reminder serves a simulated order.

These timings are design assumptions. The offline HTML supports a tab draft where browser storage works. It has no worker and loses order state on reload. Use the local server for persistent preview links, reminder checks and personalised media.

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
