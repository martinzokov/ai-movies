import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { studio } from "../server.js";
import Stripe from "stripe";
import sharp from "sharp";
import { price } from "../public/model.js";
import { catalog } from "../campaigns/index.js";
const example = {
  role: "child",
  names: ["Ari", "Jo", "Mae"],
  slug: "birthday",
  email: "studio@example.com",
  answers: ["Under 4", "Forest", "Bear"],
  memory: "The first trip.",
  note: "Love, Jo",
  permission: true,
  photos: [],
};
function setup(t, opts = {}) {
  const dir = mkdtempSync(join(tmpdir(), "studio-"));
  const s = studio({ dir, ...opts }),
    api = request(s.app);
  t.after(() => {
    s.close();
    rmSync(dir, { recursive: true, force: true });
  });
  async function preview(b = {}) {
    const {
      body: { owner },
    } = await api
      .post("/preview")
      .send({ ...example, ...b })
      .expect(200);
    return {
      owner,
      path: "/order/" + owner,
      post: (a, b = {}, code = 200) =>
        api
          .post("/order/" + owner + "/" + a)
          .send(b)
          .expect(code),
      get: async () => (await api.get("/order/" + owner).expect(200)).body,
    };
  }
  return { ...s, dir, api, preview };
}
test("Real child bundle to film, print, audio, scoped viewing, rotation and revocation", async (t) => {
  const { dir, api, work, preview } = setup(t);
  const png = await sharp({
    create: { width: 12, height: 15, channels: 3, background: "red" },
  })
    .png()
    .toBuffer();
  const { post, get, owner } = await preview({
    photos: ["data:image/png;base64," + png.toString("base64")],
  });
  await api
    .get("/media/" + owner + "/poster.png")
    .expect("Content-Type", /png/)
    .expect(200);
  await post("approve", {}, 409);
  await post(
    "checkout",
    { tier: 0, extras: ["letter"], result: "success" },
    400,
  );
  await post("checkout", {
    tier: 0,
    extras: ["music", "book"],
    total: 1,
    result: "success",
  });
  const o = await get();
  assert.equal(o.total, 7670);
  await post("checkout", { tier: 0, extras: [], result: "success" }, 409);
  await post("approve", { script: o.script });
  await work();
  const r = await get();
  assert.equal(r.state, "ready");
  const info = JSON.parse(
    execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration:stream=codec_name",
      "-of",
      "json",
      join(dir, r.id, "movie.mp4"),
    ]),
  );
  assert.ok(Math.abs(+info.format.duration - 90) < 0.2);
  assert.deepEqual(
    info.streams.map((s) => s.codec_name),
    ["h264", "aac"],
  );
  for (const f of ["book.pdf", "music.mp3"])
    await api.get("/media/" + owner + "/" + f).expect(200);
  const g = await api.get("/gift/" + r.gift).expect(200);
  assert.deepEqual(Object.keys(g.body), ["title", "brand"]);
  await api.get("/order/" + r.gift).expect(404);
  await api.get("/media/" + r.gift + "/book.pdf?gift=1").expect(404);
  await api
    .get("/media/" + r.gift + "/movie.mp4?gift=1")
    .set("Range", "bytes=0-1023")
    .expect(206);
  await post("rotate");
  await api.get("/gift/" + r.gift).expect(404);
  const latest = await get();
  await post("refund");
  await api.get("/gift/" + latest.gift).expect(404);
  await api.get("/media/" + owner + "/movie.mp4").expect(404);
});
test("Consent, pricing, cancellation, letter gate, failed job and retry", async (t) => {
  let tries = 0;
  const { api, work, preview } = setup(t, {
    renderer: async () => {
      if (!tries++) throw Error("offline");
    },
  });
  await api
    .post("/preview")
    .send({ ...example, permission: false })
    .expect(400);
  const { get, post } = await preview({ role: "partner" });
  for (const result of ["decline", "cancel", "success"]) {
    assert.equal((await get()).state, "preview");
    await post("checkout", { tier: 2, extras: ["letter"], result });
  }
  const { script } = await get();
  await post("approve", { script }, 400);
  await post("edit", { script, letter: "My heart" });
  await post("approve", { script, letter: "My heart" });
  await post("approve", { script }, 409);
  await work();
  assert.equal((await get()).state, "failed");
  await post("retry");
  await work();
  assert.equal((await get()).state, "ready");
  for (const extras of [["letter", "letter"], ["free"]])
    assert.throws(() => price(catalog().birthday, example, 0, extras));
});
test("Stripe test adapter checks signature, session, amount, paid status and replay", async (t) => {
  const key = "sk_test_fake",
    secret = "whsec_testing",
    client = new Stripe(key);
  client.checkout.sessions.create = async (payload) => ({
    id: "cs_test",
    url: "https://example.com",
    ...payload,
  });
  const { api, preview } = setup(t, { key, secret, client });
  const { post, get } = await preview();
  await post("checkout", { tier: 0, extras: [] });
  const o = await get();
  assert.equal(o.state, "pending");
  const hook = (fields, code = 200) => {
    const payload = JSON.stringify({
      type: "checkout.session.completed",
      livemode: false,
      data: {
        object: {
          mode: "payment",
          metadata: { lantern: o.id },
          id: "cs_test",
          payment_status: "paid",
          amount_total: 5480,
          currency: "usd",
          ...fields,
        },
      },
    });
    const sig = client.webhooks.generateTestHeaderString({ payload, secret });
    return api
      .post("/stripe")
      .set("Stripe-Signature", sig)
      .type("json")
      .send(payload)
      .expect(code);
  };
  await api.post("/stripe").send({}).expect(400);
  await hook({ id: "wrong" });
  await hook({ payment_status: "unpaid" });
  await hook({ amount_total: 1 }, 400);
  assert.equal((await get()).state, "pending");
  await hook({});
  await hook({});
  const paid = await get();
  assert.equal(paid.state, "review");
  assert.equal(paid.mail.length, 3);
});

test("Recovery is opt-in, capped, idempotent and stops at unsubscribe or purchase", async (t) => {
  const start = Date.now();
  t.mock.timers.enable({ apis: ["Date"], now: start });
  const { preview, work } = setup(t);
  const allowed = await preview({ reminders: true }),
    silent = await preview(),
    stopped = await preview({ reminders: true }),
    paid = await preview({ reminders: true });
  await stopped.post("unsubscribe");
  await paid.post("checkout", { tier: 0, extras: [], result: "success" });
  for (const h of [1, 2, 2, 24, 72, 100]) {
    t.mock.timers.setTime(start + h * 3600000);
    await work();
  }
  assert.equal((await allowed.get()).mail.length, 4);
  assert.equal((await silent.get()).mail.length, 1);
  assert.equal((await stopped.get()).mail.length, 1);
  assert.equal((await paid.get()).nudges, undefined);
});
test("Branch details produce a named preview with an illustrated fallback and a validated starting quote", async (t) => {
  const { api, preview } = setup(t);
  const details = {
    world: "Moon",
    favourite: "Rocket ships",
    strength: "Curiosity",
    sidekick: "Pip",
    feeling: "Loved",
    hair: "3",
    skin: "2",
    glasses: "yes",
  };
  const p = await preview({
    details,
    selection: { tier: 2, extras: ["book", "music"] },
  });
  const order = await p.get();
  assert.match(order.script, /Pip/);
  assert.match(order.script, /Rocket ships/);
  assert.equal(order.selection.tier, 2);
  await api
    .get("/media/" + p.owner + "/poster.png")
    .expect(200)
    .expect("Content-Type", /png/);
  await api
    .post("/preview")
    .send({ ...example, details, selection: { tier: 0, extras: ["letter"] } })
    .expect(400);
});
