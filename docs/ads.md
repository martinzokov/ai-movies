# Creative and measurement playbook

See [18 observed German cards](research.md) and [our draft gallery](../ads/index.html). Everything below is an original proposal.

## Build a campaign

Edit the three angles in the campaign JSON. Run `npm run ads` at the project root. It regenerates [copy and destinations](../ads/creative.csv) and two PNGs per concept, 1080 × 1350 and 1080 × 1920. The CSV is a creative manifest, not an Ads Manager import. The local link tests the flow. Set SITE_URL to an authorised staging origin to generate staging links. Keep the root path and hash. Validate the first question on mobile, including after redirects.

| Buyer | Opening hook | Visual direction | First action |
|---|---|---|---|
| Partner | An almost-forgotten detail from a first date | A pair of balloons, then a ticket or café table in the sample | Time together |
| Parent or guardian | A familiar toy gets a starring role | Teddy, then matching companion on the poster | Age band |
| Friend | Turn an inside joke into a title | Two travellers and an unexpected prop | Connection |

Every draft offers the free poster. The local illustrations are placeholders for the finished output style. For a production shoot, keep the headline, scene and poster action legible without reading the caption. Recompose each crop for placement UI. Check the whole journey in the advertised language. Avoid promises of narration, delivery dates, customer reactions or discounts without the corresponding product or proof.

## Original alternate copy

**German partner** · „Der Umweg vom ersten Date wird eure erste Szene. Gib eurer Geschichte einen Titel und schau dir das Filmplakat kostenlos an.“ Headline „Euer Film beginnt hier“. CTA „Mehr dazu“.

**German parent** · „Der kleine Bär geht überall mit. Jetzt bekommt er eine Rolle im Geburtstagsfilm deines Kindes. Entdecke zuerst das kostenlose Filmplakat.“ Headline „Ein Abenteuer mit dem Lieblingsteddy“. CTA „Mehr dazu“.

**Deadline variant** · Lead with the order cutoff, actual gift date and approval condition. Replace stale images and pause affected ads at the earliest cutoff. German text is copy material only. The shipped interface is English.

## Fifteen-second vertical storyboard

| Time | Picture | Caption or voice |
|---|---|---|
| 0–2 | Close shot of a well-worn train ticket | “We almost missed it.” |
| 2–5 | A second ticket slides beside it. Cut to two names on a poster. | “Our first date, in one little film.” |
| 5–9 | Screen recording of choosing the setting and adding a memory | “You tell the story.” |
| 9–12 | Actual sample scene, including its caption | “You approve every word.” |
| 12–15 | Poster held on screen with brand and action | “Make your free poster.” |

For a parent version, swap tickets for a worn toy, show the world selector, and finish on the child-safe poster. Use fictional names and owned props. Obtain explicit releases for any genuine reaction footage.

## Learning plan

1. Test the same child concept with general entry versus preselected child, holding occasion, placement, audience and creative constant. In the general branch omit the for parameter. Compare preview completion per landing and paid orders per landing. Check wrong-role Back usage.
2. Within each recipient compare a detail-led hook with the plain offer. Hold crop and scene constant. Use paid economics as the decision metric. Clicks and poster creation diagnose where a variant loses buyers.
3. Rotate one visual variable at a time, such as full scene versus a gift label around the same art. Retest with a verified cutoff only when capacity allows. Use a defined spend ceiling and observation period before any authorised launch. Avoid conclusions from sparse purchases.
4. Suppress buyers from acquisition follow-ups where permitted. For consented preview abandoners test one reminder with a secure return action. Approval nudges belong in order service. Stop acquisition for a date if fulfilment is at risk.

## Measurement contract for a production adapter

The demo stores the utm_content ID at preview. No pixels or advertising calls run. Add consent-aware first-party events only after review.

| Event | Trigger | Allowed analytical fields |
|---|---|---|
| landing, builder_start | first visible surface and first answer | campaign ID, creative ID, placement, anonymous visit ID |
| step_complete, preview_ready | accepted answer and successful poster | opaque step number, latency, campaign ID |
| checkout_start, paid | session created and reconciled payment | deduplication key, minor-unit total, currency, tier |
| approved, delivered, refund | confirmed order transitions | opaque event ID, elapsed hours, amount if applicable |

Keep operational events internal by default. Make purchase deduplication consistent between browser and server if both are later used. Track completion as previews / starts, purchase rate as paid / previews, approval rate as approved / paid, and delivery reliability as on-time / due orders. Evaluate settled revenue less refunds, taxes, processing, preview generation across all visitors, rendering, support and media spend by cohort. Break-even acquisition cost is pre-ad contribution divided by paid orders. No performance data was visible in the sampled ads.
