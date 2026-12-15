---
name: film-storefront
description: Build movie gift landing pages, recipient-aware questionnaires, poster previews and sample storyboards for this project.
---
# Film Storefront

From the project root read docs/flows.md through the screen contract. Campaign-specific facts belong in campaigns/<slug>.json. The home page, sample, offer and wizard are in public/app.js. Branch definitions and totals are in public/model.js. Art is shared by art.js, the renderer and ads.

Match the ad's opening promise to the first question. Test /?c=<slug>#make and /?c=<slug>&for=child#make including Back and changing role. Keep a visible price, realistic output, rights check and preview before purchase. Use only authentic proof. Region changes need interface, email, voice, dates and policies translated together. Currency formatting alone does not translate a page.

If adding a branch, map its answers into the draft in server.js, limit text, reset incompatible answers and extras, and adapt tests. Exercise narrow screens, keyboard flow, missing photo and expired deadline. Refresh samples with npm run samples. Run node --test test/client.test.js and the full suite after shared changes.

Read docs/walkthrough.md for the two live paths and psychological hypotheses. Trace the promise from first tap through an answer to a named chapter or sample. Keep the occasion editable on role links. For every conditional question check dependent fields after Back, role changes and custom answers. Update detailKeys, chapters and storyScript in public/model.js as appropriate. Test with fictional photos and the avatar path, including permission, opt-in tab recovery, editable add-ons, email timing and transparent savings. Keep recovery optional. Rebuild Preview.html with npm run preview and run node --test test/portable.test.js after UI changes.
