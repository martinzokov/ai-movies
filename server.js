import express from "express";
import { DatabaseSync } from "node:sqlite";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import Stripe from "stripe";
import sharp from "sharp";
import { catalog } from "./campaigns/index.js";
import {
  roles,
  price,
  money,
  storyScript,
  detailKeys,
} from "./public/model.js";
import { frame, scene } from "./art.js";
import { render } from "./render.js";
const token = () => randomBytes(24).toString("hex");
function check(ok, msg = "Check your answers", status = 400) {
  if (!ok) throw Object.assign(Error(msg), { status });
}
function field(t, max = 90) {
  check(typeof t === "string" && t.trim() && t.length <= max);
  return t.trim().replace(/\s+/g, " ");
}
function draft({ role, names, answers: [a, b, d], memory, note, config }) {
  const lead =
    role === "child"
      ? ["A story for you · " + a, b, "A companion for the journey — " + d]
      : role === "partner"
        ? [
            "Time together — " + a,
            "Our first chapter — " + b,
            "A detail I still remember — " + d,
          ]
        : [a, b, "Unmistakably you — " + d];
  return [
    config.occasion + " | " + names.join(" & "),
    ...lead,
    memory,
    note,
  ].join("\n");
}
export function studio({
  dir = resolve(".studio"),
  origin = "http://127.0.0.1:4317",
  key = "",
  secret = "",
  renderer = render,
  client,
} = {}) {
  check(
    !key || (key.startsWith("sk_test_") && secret.startsWith("whsec_")),
    "Only Stripe test mode is supported",
  );
  const stripe = key ? client || new Stripe(key) : null;
  const app = express(),
    campaigns = catalog();
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(dir, "orders.db"));
  db.exec(
    "CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, owner TEXT UNIQUE, gift TEXT UNIQUE, data TEXT)",
  );
  const save = (o) =>
    db
      .prepare("INSERT OR REPLACE INTO orders VALUES (?,?,?,?)")
      .run(o.id, o.owner, o.gift || null, JSON.stringify(o));
  function get(t, col = "owner") {
    const row = db
      .prepare("SELECT data FROM orders WHERE " + col + "=?")
      .get(t || "");
    check(row, "Link unavailable", 404);
    return JSON.parse(row.data);
  }
  const all = () =>
    db
      .prepare("SELECT data FROM orders")
      .all()
      .map((r) => JSON.parse(r.data));
  const summary = ({
    photos,
    session,
    payment,
    owner,
    checkoutUrl,
    ...rest
  }) => ({
    ...rest,
    checkoutUrl: rest.state === "pending" ? checkoutUrl : undefined,
  });
  function mail(o, subject, body) {
    o.mail.unshift({
      subject,
      body: body + " " + origin + "/?c=" + o.slug + "#order/" + o.owner,
      at: Date.now(),
    });
  }
  function paid(o) {
    o.state = "review";
    o.paidAt = Date.now();
    mail(
      o,
      "Payment confirmed · " + o.id,
      "Receipt for " +
        money(o.config, o.total) +
        " including all selected extras. View order",
    );
    mail(
      o,
      "Your script is ready",
      "Check names and details. Production waits for your approval.",
    );
    save(o);
  }
  app.use((req, res, next) => {
    res.set({
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    });
    if (
      req.method === "POST" &&
      req.headers.origin &&
      req.headers.origin !== origin
    )
      return res.sendStatus(403);
    next();
  });
  app.post("/stripe", express.raw({ type: "application/json" }), (req, res) => {
    check(stripe, "Disabled", 404);
    let event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        req.headers["stripe-signature"],
        secret,
      );
    } catch {
      check(false, "Invalid signature");
    }
    check(event.livemode === false);
    const s = event.data.object;
    if (
      [
        "checkout.session.completed",
        "checkout.session.async_payment_succeeded",
        "checkout.session.expired",
        "checkout.session.async_payment_failed",
      ].includes(event.type) &&
      s.metadata?.lantern
    ) {
      const o = get(s.metadata.lantern, "id");
      if (o.state === "pending" && o.session === s.id) {
        if (
          [
            "checkout.session.expired",
            "checkout.session.async_payment_failed",
          ].includes(event.type)
        ) {
          o.state = "preview";
          save(o);
        } else if (s.payment_status === "paid") {
          check(
            s.amount_total === o.total &&
              s.currency === o.config.currency.toLowerCase() &&
              s.mode === "payment",
          );
          o.payment = s.payment_intent;
          paid(o);
        }
      }
    }
    res.json({ received: true });
  });
  app.use(express.json({ limit: "13mb" }));
  app.get("/config", (_, res) =>
    res.json({ campaigns, mode: stripe ? "stripe" : "demo" }),
  );
  app.get("/art/:slug", (req, res) => {
    check(Object.hasOwn(campaigns, req.params.slug));
    res
      .type("svg")
      .send(scene(campaigns[req.params.slug], Number(req.query.i) || 0));
  });
  app.post("/preview", async (req, res) => {
    const b = req.body,
      c = campaigns[b.slug];
    check(
      Object.hasOwn(campaigns, b.slug) &&
        Object.hasOwn(roles, b.role) &&
        b.permission === true,
    );
    check(
      Array.isArray(b.names) &&
        b.names.length >= 1 &&
        b.names.length <= 4 &&
        b.answers?.length === 3 &&
        Array.isArray(b.answers),
    );
    check(typeof b.email === "string" && /^\S+@\S+\.\S+$/.test(b.email));
    const o = {
      slug: b.slug,
      config: c,
      role: b.role,
      names: b.names.map((n) => field(n, 20)),
      answers: b.answers.map((a) => field(a, 70)),
      memory: field(b.memory, 110),
      note: field(b.note, 90),
      email: field(b.email, 254),
      permissionAt: Date.now(),
      source: /^[a-z0-9_-]{1,70}$/.test(b.source || "") ? b.source : null,
      id: token().slice(0, 18),
      owner: token(),
      photos: [],
      state: "preview",
      mail: [],
      mode: stripe ? "stripe" : "demo",
    };
    check(Array.isArray(b.photos) && b.photos.length <= o.names.length);
    for (const p of b.photos) {
      check(
        typeof p === "string" &&
          p.length <= 3000000 &&
          /^data:image\/(jpeg|png|webp);base64,/.test(p),
      );
      try {
        o.photos.push(
          (
            await sharp(Buffer.from(p.split(",")[1], "base64"), {
              limitInputPixels: 30000000,
            })
              .rotate()
              .resize(180, 180)
              .jpeg()
              .toBuffer()
          ).toString("base64"),
        );
      } catch {
        check(false, "Unreadable image");
      }
    }
    if (b.details) {
      o.details = Object.fromEntries(
        detailKeys
          .filter((k) => b.details[k])
          .map((k) => [k, field(b.details[k], 60)]),
      );
      o.details.noPhoto = o.photos.length === 0;
    }
    if (b.selection) {
      try {
        price(c, o, b.selection.tier, b.selection.extras);
      } catch {
        check(false, "Invalid selection");
      }
      o.selection = { tier: b.selection.tier, extras: b.selection.extras };
    }
    o.reminders = b.reminders === true;
    o.script = o.details ? storyScript(o) : draft(o);
    mail(o, "Your poster is ready", "Return to your free preview at");
    save(o);
    res.json({ owner: o.owner });
  });
  app.get("/order/:t", (req, res) => res.json(summary(get(req.params.t))));
  app.post("/order/:t/:action", async (req, res) => {
    const o = get(req.params.t),
      b = req.body,
      requireState = (...states) =>
        check(
          states.includes(o.state),
          "Order has changed. Refresh to continue.",
          409,
        );
    switch (req.params.action) {
      case "selection":
        requireState("preview");
        try {
          price(o.config, o, b.tier, b.extras);
        } catch {
          check(false, "Invalid selection");
        }
        o.selection = { tier: b.tier, extras: b.extras };
        break;
      case "unsubscribe":
        o.reminders = false;
        break;
      case "checkout": {
        requireState("preview");
        check(
          o.mode === (stripe ? "stripe" : "demo"),
          "Use original checkout mode",
        );
        let quote;
        try {
          quote = price(o.config, o, b.tier, b.extras);
        } catch {
          check(false, "Invalid selection");
        }
        Object.assign(o, { tier: b.tier, extras: b.extras, ...quote });
        if (!stripe) {
          check(["success", "decline", "cancel"].includes(b.result));
          if (b.result === "success") paid(o);
          else
            return res.json({
              message:
                b.result === "decline"
                  ? "Test payment declined. Try again."
                  : "Checkout cancelled. Your preview is saved.",
            });
        } else {
          o.state = "starting";
          save(o);
          try {
            const session = await stripe.checkout.sessions.create(
              {
                mode: "payment",
                metadata: { lantern: o.id },
                line_items: [
                  {
                    quantity: 1,
                    price_data: {
                      unit_amount: o.total,
                      currency: o.config.currency.toLowerCase(),
                      product_data: {
                        name:
                          o.config.brand +
                          " · " +
                          o.config.tiers[o.tier][0] +
                          " " +
                          o.extras.join(" "),
                      },
                    },
                  },
                ],
                success_url: origin + "/?c=" + o.slug + "#order/" + o.owner,
                cancel_url: origin + "/?c=" + o.slug + "#order/" + o.owner,
              },
              { idempotencyKey: o.id + "-" + token() },
            );
            o.state = "pending";
            o.session = session.id;
            o.checkoutUrl = session.url;
            save(o);
            return res.json({ url: session.url });
          } catch {
            o.state = "preview";
            save(o);
            check(false, "Unable to open Stripe test checkout", 502);
          }
        }
        break;
      }
      case "edit":
      case "approve": {
        requireState("review");
        const lines = b.script?.split?.("\n");
        check(lines && lines.length >= 2 && lines.length <= 10);
        o.script = lines.map((l) => field(l, 120)).join("\n");
        if (o.extras.includes("letter"))
          o.letter = b.letter ? field(b.letter, 400) : "";
        if (req.params.action === "approve") {
          check(
            !o.extras.includes("letter") || o.letter,
            "Add your closing letter first",
          );
          o.state = "queued";
          o.approvedAt = Date.now();
          mail(
            o,
            "Approved for production",
            "Your film is in the queue. Check progress at",
          );
        }
        break;
      }
      case "retry":
        requireState("failed");
        o.state = "queued";
        break;
      case "rotate":
        requireState("ready");
        o.gift = token();
        break;
      case "refund":
        requireState("review", "queued", "rendering", "ready", "failed");
        check(o.mode === "demo" && !stripe, "Demo refunds only");
        o.state = "refunded";
        delete o.gift;
        mail(
          o,
          "Demo refund confirmed",
          "Your film and gift links have been switched off.",
        );
        break;
      default:
        check(false, "Unknown action", 404);
    }
    save(o);
    res.json(summary(o));
  });
  app.get("/gift/:t", (req, res) => {
    const o = get(req.params.t, "gift");
    check(o.state === "ready");
    res.json({ title: o.names.join(" & "), brand: o.config.brand });
  });
  app.get("/media/:t/:name", async (req, res) => {
    const { t, name } = req.params,
      guest = req.query.gift === "1",
      o = get(t, guest ? "gift" : "owner");
    check(
      o.state !== "refunded" && (!guest || o.state === "ready"),
      "Unavailable",
      404,
    );
    if (name === "poster.png" && !guest)
      return res.type("png").send(await frame(o, o.names.join(" & "), 0, true));
    check(
      o.state === "ready" &&
        (name === "movie.mp4" ||
          (!guest &&
            ((name === "book.pdf" && o.extras.includes("book")) ||
              (name === "music.mp3" && o.extras.includes("music"))))),
      "File unavailable",
      404,
    );
    res.sendFile(resolve(dir, o.id, name), { dotfiles: "allow" });
  });
  app.use("/examples", express.static("creative/art"));
  app.use("/ads", express.static("ads"));
  app.use(express.static("public"));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({
      message:
        err.status && err.type === undefined
          ? err.message
          : "Could not process request",
    });
  });
  for (const o of all())
    if (o.state === "rendering") {
      o.state = "queued";
      save(o);
    }
  let busy = false;
  async function work() {
    if (busy) return;
    const jobs = all();
    for (const o of jobs) {
      if (o.state !== "preview" || !o.reminders) continue;
      const now = Date.now(),
        age = now - o.permissionAt,
        cut = Date.parse(o.config.deadline);
      if (cut <= now) continue;
      const schedule = o.config.reminderHours || [2, 24, 72];
      if (cut - now <= 86400000) {
        if (o.lastCall) continue;
        o.lastCall = true;
        mail(
          o,
          "Order window closing",
          "Check delivery timing and review your saved poster. You can stop reminders on the order page.",
        );
      } else {
        const due = schedule.filter((h) => age >= h * 3600000).length;
        if (due <= (o.nudges || 0)) continue;
        o.nudges = due;
        mail(
          o,
          [
            "Keep your poster handy",
            "Revisit the opening scene",
            "One last look at your story",
          ][due - 1],
          "Your preview is saved. No payment has been taken. Stop reminders on the order page.",
        );
      }
      save(o);
    }
    for (const o of jobs)
      if (
        o.state === "review" &&
        !o.reminded &&
        Date.now() - o.paidAt > 3600000 * 12
      ) {
        mail(
          o,
          "Still waiting for approval",
          "Review your script before we start.",
        );
        o.reminded = true;
        save(o);
      }
    const o = jobs.find((o) => o.state === "queued");
    if (!o) return;
    busy = true;
    o.state = "rendering";
    save(o);
    try {
      await renderer(o, join(dir, o.id));
      if (get(o.owner).state !== "rendering") return;
      o.state = "ready";
      o.readyAt = Date.now();
      o.gift = token();
      mail(
        o,
        "Your film is ready",
        "Watch, download and find your separate surprise link at",
      );
      save(o);
    } catch (e) {
      console.error("Render failed", o.id, e.code);
      if (get(o.owner).state === "rendering") {
        o.state = "failed";
        mail(
          o,
          "Production paused",
          "Retry from your order page. No new payment is needed.",
        );
        save(o);
      }
    } finally {
      busy = false;
    }
  }
  return { app, work, close: () => db.close() };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 4317),
    origin = "http://127.0.0.1:" + port;
  const { app, work } = studio({
    origin,
    key: process.env.STRIPE_TEST_KEY,
    secret: process.env.STRIPE_WEBHOOK_SECRET,
  });
  app.listen(port, "127.0.0.1", () => console.log(origin));
  setInterval(work, 1500);
}
