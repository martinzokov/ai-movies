---
name: film-delivery
description: Implement script approval, rendering, digital file delivery, gift access, email and aftercare for personalised film orders.
---
# Film Delivery

Read docs/flows.md from the project root. server.js owns state and the local mail queue. render.js builds cards, audio, book and MP4. art.js draws the poster. Confirm output rights and use fictional fixtures.

Before rendering require paid state, current approved script and any purchased letter. Bind replacement providers to approved inputs and ordered duration. Keep source photos private and scope the recipient to the finished film. Before releasing the movie check playback, names, duration, extras and no missing pages. When adding a provider, test a failure and retry, refund during work and interruption recovery. Simulated email is a local inbox only.

Run npm test and check ffprobe output for a new format. Prove that rotated or refunded links fail and the owner can access only purchased extras. Report timing assumptions and any gaps before live delivery.
