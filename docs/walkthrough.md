# What happens between the ad and payment

**Observed 15 December 2026.** I followed two paths on the live sites with fictional information. I reached the English hosted checkout and opened its line-item summary. I reached the German offer with payment controls, changed the bundle, and restored the original selection. No card, wallet, address or payment was submitted. The two paths differ in language, geography, recipient, occasion and photo choice. Any of these or a running experiment could explain the differences.

## What the progress bar hides

Rows refer to the site's own step counter. A step can contain several screens. Percentages changed even while the number stayed the same. The table records the selected path, including branches, rather than every possible option.

| Step | [English partner entry](https://www.ourchristmasmovie.com/erstellen) | [German child ad entry](https://www.unser-weihnachtsfilm.de/erstellen?fuer=kind) |
|---|---|---|
| 1 | Twelve recipient choices, free preview and seven-minute estimate. Partner changed the count from 20 to 18. | Child preselected by URL. Birthday chosen among four occasions. 17 steps. |
| 2 | Anniversary from six occasions. | Age 6–7. Bands included adult children. |
| 3 | Together 6–15 years. | Magic forest chosen over castle, pirates or space. |
| 4 | Meeting through friends → dinner. The follow-up moved progress from 22 to 25%. | Animals → dinosaurs. Other interests included music, craft and vehicles. |
| 5 | Friendship → romance → a walk. | Courage → example at the doctor. |
| 6 | First meeting nerves → which person. Also an escape for people who cannot recall a funny event. | Desired emotional takeaway, here feeling loved. |
| 7 | Shared laughter → game nights. | Companion type, here a soft toy. |
| 8 | Desired feeling, here gratitude. | Single photo, group photo guidance, processing permission, defer until after purchase. Chose to defer. |
| 9 | Two separate upload slots. Inserted one generated adult portrait in each. Replace controls and privacy text changed from one selected picture to two. A no-photo route was available. | Child name. Skipping a photo led through skin tone, hair colour and length, eyes and glasses, then toy name or unnamed. Progress moved from 53 to 58% within step 9. |
| 10 | Partner’s first name. | Tone, including a calmer bedtime option. |
| 11 | Dog, cat, kids or no one. Dog plus child opened pet name and comma-separated child names, a 4/6 indicator, dog breed and coat colour. The child added $4.90. | Free detail with changing suggestion chips. Selecting favourite food inserted a prompt using the child’s name. Added pizza. A surprise option was visible. |
| 12 | Romantic, funny or adventurous. | Sample song control with €23.90 end-song choice. Declined. The same step asked how to pronounce the child and toy names, each with a custom option. |
| 13 | Free detail with examples such as nicknames, music and rituals. Chose surprise. | Character explanation. The page says bespoke characters follow purchase. The media area appeared blank in this browser. |
| 14 | Giver’s name requested late. | Personalised book opening used the child, favourite animal and toy. Page indicator 1 of 13. Next exposed unrelated sample text alongside the personal story. PDF offered at €14.90. Declined. |
| 15 | Approximate-character explanation. Media area appeared blank. | No separate screen observed. The counter advanced to 16. |
| 16 | No separate screen observed. Back from email returned to 15. | Personal admission ticket bearing the child’s name, preview explanation and email input. |
| 17 | Email prompt at 94%. | Duration tickets at 100%. Chose three minutes. |
| 18 | Duration tickets at 100%. Chose the premium package. | Already on the offer page. |

**Email behaviour.** Both sites disclosed up to three reminders for a visitor who has yet to order and one before the holiday cutoff. A reserved example.com test address triggered a deliverability warning with the option to continue using that address. No real inbox was used. I did not receive messages or verify their content, timing, unsubscribe handling or delivery. The preview transition was quick enough that I could not verify a distinct loading animation or its duration. The child page showed a personalised story excerpt before contact capture.

## Where the money decisions actually happen

| Stage | English adult | German child |
|---|---|---|
| Final question | Approx. 6-minute package first at $99.90, then 90s $49.90, 2m $59.90, 3m $69.90. | Approx. 6-minute package first at €79.90, then 3m €59.90, 2m €54.90, 90s €39.90. |
| First offer view | Names over portrait poster area, total and order anchor, story and chapter list before the order section. The poster area stayed pale during inspection. | Cutoff and review strip, child name on a sample poster, prominent order CTA, order section with a return link to the story. |
| Personal proof | A castle dinner mirrored the meeting. Nine chapters called back to the walk, nerves, dog, game nights and gratitude. | Opening used dinosaurs and the toy. Nine chapters used the forest, bravery at the doctor and feeling loved. The poster still showed example characters. |
| Bundle mechanics | Three-minute film, song, PDF and narrated closing letter. $30 combined surcharge versus $49.70 separately. One paid extra person. | Standard selection started with no extras. Checking the €20 bundle enabled song, PDF and audio story together. Removing one would remove the discount. Each toggle showed its resulting total. |
| Order review | $69.90 + $4.90 + $30 = **$104.80**. Poster, printable QR gift card and digital delivery listed. PayPal, card and more options. | €59.90 → €79.90 → €59.90 when bundle toggled on and off. Individual extras summed to €51.70. PayPal, Klarna and card controls. |
| Stopping point | More payment options opened a Stripe-hosted order summary. Details confirmed a three-minute film with nine chapters and the two surcharges. Tax awaited an address. Back returned to an offer route with blank content in this browser. | Stopped at the payment controls. No payment method selected. |

The approximately six-minute label includes extras in the sales presentation. The English checkout still identified the main film as three minutes. Do not promise a six-minute main film on this evidence. The [English help page](https://www.ourchristmasmovie.com/hilfe) described a different bundle price in the earlier audit. The German top ticket compared against €99.80 while the offer compared against €111.60. Use one server quote for all comparisons. The reference also showed different order counts in separate page sections. Never reuse those figures.

**Return visit.** Opening a fresh German builder tab showed the recipient chooser. The English home opened with its normal start action. Neither first view demonstrated automatic recovery. The reminder disclosure and [public preview-link instructions](https://www.ourchristmasmovie.com/hilfe) are evidence of intended recovery. The local reminder schedule is our own proposal.

## Psychological hypotheses to test

| Moment | Plausible reason it helps | Product decision and test |
|---|---|---|
| Role-specific ad → immediate question | The buyer recognises the promise without searching for the right form. | Hold the creative fixed. Compare generic and child entry on starts, Back use and completed previews per landing. |
| Easy recognition → narrower memory | Choosing a scene is easier than writing a screenplay. Details make a generic story feel owned. | Offer taps, context-specific follow-ups and custom input. Compare skips and meaningful details supplied. |
| Desired feeling before upload | A buyer can imagine the recipient’s reaction before investing effort. | Reflect that feeling in the last chapter. Test whether the callback improves script acceptance. |
| Photo choices and late names | Privacy reassurance and a fallback can reduce abandonment on a phone. Names make later questions feel personal. | Count upload errors and recovery by route. Keep photo authority explicit. |
| Personalised excerpt before an extra | Buyers can judge the book or soundtrack before deciding. | Show a real excerpt. Measure attachment, removals at checkout and refund rates. |
| Invitation at 94% | The name and ticket make the next action concrete. A late email request can still surprise users. | Explain what is free early, separate optional recovery from delivery and allow corrections. Track email-to-preview completion. |
| Premium first, ticket metaphor | A complete gift sets a comparison point. Prices can confuse when duration and extras mix. | Separate the main runtime and itemised extras, keep a clear film-only path, monitor bundle removals and support contacts. |
| Named poster and chapter callbacks | Recognition supplies evidence before bespoke production. | Show which assets are samples and which facts came from answers. Test preview-first against order-first and compare paid conversion and refunds. |
| Proof and reversibility near checkout | A sample, approval gate, buyer evidence and a credible refund policy can reduce uncertainty. | Publish only actual guarantees and verified proof. Place a separate review step before external checkout. |

These are hypotheses. No conversion rates or private experiment results were accessible. For the implementation differences see [our flow contract](flows.md) and [ad format notes](ads.md).
