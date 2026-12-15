# Creative and measurement playbook

[Source sample of 18 German ads](research.md#ad-evidence) · [Follow-up journeys](walkthrough.md) · [New gallery](../ads/formats/index.html) · [Copy sheet](../ads/formats/manifest.csv) · [Generation data](../ads/formats/manifest.json)

## What the German ads actually show

On 15 December 2026 the [same Meta search](https://www.facebook.com/ads/library/?active_status=all&ad_type=all&country=ALL&is_targeted_country=false&media_type=all&q=unser-weihnachtsfilm.de&search_type=keyword_unordered&sort_data%5Bmode%5D=total_impressions&sort_data%5Bdirection%5D=desc) returned about 1,200 matches. The first 22 large creative assets I could inspect were static images. Twelve measured 480 × 600 and ten measured 338 × 600 in the library. These are the displayed assets. Master resolution, overall video share and spend by format are unknown. The ten close reads below overlap with six IDs in the earlier sample. Together the two passes cover 22 distinct IDs.

| Ad examples | Image structure | How the copy works |
|---|---|---|
| [Palace feed](https://www.facebook.com/ads/library/?id=1801554727769757), [vertical](https://www.facebook.com/ads/library/?id=2578242382670495), [sleigh](https://www.facebook.com/ads/library/?id=1804647370645110) | A girl and toy in an illustrated world. Large black cutoff at the top, blue supporting line, art, brand and poster action. The vertical variant centres a compact white card on blue. | Lead with timing, then let the child be the heroine. The sleigh swaps the setting and mentions the 20th where another uses the 22nd. Never infer a universal cutoff. |
| [Childhood detail](https://www.facebook.com/ads/library/?id=1382181790605699) | Boy in lantern light. Large upper hook and a lower deadline. | Oversized boots and a teddy give the idea of fleeting childhood a physical detail. The parent can supply their own equivalent in the quiz. |
| [Vertical dilemma](https://www.facebook.com/ads/library/?id=2334975653746382), [feed dilemma](https://www.facebook.com/ads/library/?id=1730289918740598), [socks](https://www.facebook.com/ads/library/?id=2107684793285945) | Two stacked scenes. Panic buying at a petrol station versus a sofa premiere. Another fills the vertical frame with last year’s socks versus the named film. | The panel captions carry the joke even where no primary text was visible. The fuller caption makes an either-or appeal to men comparing shopping on the 23rd with ordering by the 22nd. |
| [Embrace](https://www.facebook.com/ads/library/?id=1020350931149519), [recognition](https://www.facebook.com/ads/library/?id=1471833861055092) | Older couple embracing in winter versus seated adults watching, hand over mouth. The second uses light text on the left of a photo-style image. | Husband’s point of view, then the instant his wife recognises their story. Both sell a moment the buyer can imagine. The images alone cannot verify a customer reaction. |
| [Typed name](https://www.facebook.com/ads/library/?id=2279756409256020) | Question, input-like name field, matching illustrated title and deadline footer. | One small action has a visible payoff. The primary text describes entering a wife’s first name and seeing it become a title. |
| [Earlier gift label](https://www.facebook.com/ads/library/?id=4925252714369217) | Wrapped package, label around a scene, ingredients list. | The object explains a digital gift. Visible reuse count moved from three to five between visits. Repetition is a reason to test, never proof of returns. |

## How to generate the next set

The six families below are original adaptations. The first two use the same card composition to isolate the message. Artwork is synthetic concept art. The local film itself uses illustrated cards and captions. Replace any artwork that implies a different delivered product before advertising.

| Key | Psychological hypothesis | Write the overlay and caption | Compose the picture |
|---|---|---|---|
| scene | Recognition through a familiar object | Give an unlikely sidekick a job. Ask which world the child would choose. | One child, one prop, one clear direction of gaze. Leave the header clear. |
| memory | An incomplete anecdote invites recall | Open with one mishap. Leave the punchline to the second line. Explain the gift in the caption. | Freeze the action before the outcome. Keep both faces and the prop in frame. |
| label | Familiar wrapping makes an intangible gift concrete | Name the recipe. List two inputs and an emotional result. | Ribbon behind a high-contrast label. Reserve the lower third for ingredients and action. |
| contrast | Anticipated relief makes planning attractive | Use two parallel captions and a short invitation to picture the evening. | Repeat the same lead in a rushed scene and a quiet one. Use separate crops. |
| reaction | The buyer imagines the recipient’s perspective | Describe the instant of recognition. Avoid guarantees, invented quotes or implied endorsements. | Off-camera gaze, soft screen light, simple background, dark area behind type. |
| name | A small effort yields visible personalisation | Ask who stars. Show fictional names as finished credits. Explain the free poster. | Frame the artwork as a poster. Use real text for names and avoid simulated form controls. |

Start with [format definitions](../creative/formats.json). Keep generated art free of lettering. Place square JPEGs in creative/art, with faces near the middle and a clear edge for cropping. Use the brief and intent fields for image generation. Set art to the filename stem and second for the lower contrast panel. Keep text in the compositor so spelling, localisation and deadlines can change independently.

Override fields under creative in a campaign file. For example, a graduation campaign might use the following fragment.

```json
{
  "creative": {
    "memory": {
      "role": "friend",
      "hook": "We nearly dropped the cake.",
      "line": "And somehow we graduated.",
      "primary": "Which story belongs in your {occasion} film? Start with the friend who was there.",
      "headline": "A film for your classmate",
      "art": "cake"
    }
  }
}
```

Run `npm run ads`. Each occasion gets six concepts in 4:5 and 9:16 plus twelve simpler illustrated exports. The manifest separates overlay, subhead, primary, shortPrimary, headline, description, CTA, URL, expiry, art and brief. Review the [filterable gallery](../ads/formats/index.html) at phone size. Ensure the image tells the story without a caption, the first line works before truncation, the poster action is visible and the destination preserves the recipient. For a clean test change just the opening line, crop or destination per experiment. The supplied set is a creative menu with several variables changing together.

## Illustrated variants

Edit the three angles in the campaign JSON. Run `npm run ads` at the project root. It regenerates [copy and destinations](../ads/creative.csv) and two PNGs per concept, 1080 × 1350 and 1080 × 1920. The CSV is a creative manifest, not an Ads Manager import. The local link tests the flow. Set SITE_URL to an authorised staging origin to generate staging links. Keep the root path and hash. Validate the first question on mobile, including after redirects.

| Buyer | Opening hook | Visual direction | First action |
|---|---|---|---|
| Partner | An almost-forgotten detail from a first date | A pair of balloons, then a ticket or café table in the sample | Occasion → time together |
| Parent or guardian | A familiar toy gets a starring role | Teddy, then matching companion on the poster | Occasion → age band |
| Friend | Turn an inside joke into a title | Two travellers and an unexpected prop | Occasion → connection |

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
