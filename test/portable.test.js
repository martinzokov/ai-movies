import { test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { catalog } from "../campaigns/index.js";
import { roles } from "../public/model.js";
test("Portable partner flow, tab recovery, two photos, pet, extra cast and order changes", async (t) => {
  const dom = new JSDOM(readFileSync("Preview.html", "utf8"), {
    url: "https://test.invalid/Preview.html?c=anniversary#make",
    runScripts: "dangerously",
    beforeParse(w) {
      w.scrollTo = () => {};
    },
  });
  t.after(() => dom.window.close());
  const w = dom.window,
    doc = w.document;
  const wait = () => new Promise((r) => setTimeout(r, 12));
  await wait();
  const find = (s) => {
    const x = doc.querySelector(s);
    assert.ok(x, s + " " + doc.body.textContent.slice(0, 400));
    return x;
  };
  const tap = async (s) => {
    find(s).click();
    await wait();
  };
  const act = (k) => tap('[data-act="' + k + '"]');
  const next = () => tap("form button:not([type])");
  const fill = (name, v) => (find("[name=" + name + "]").value = v);
  assert.match(find(".role img").src, /^data:image/);
  await tap("[name=remember]");
  await act("role-partner");
  await act("pick-0");
  await act("pick-1");
  await act("pick-0");
  await act("back");
  await act("pick-2");
  assert.match(doc.body.textContent, /A message/);
  for (let i = 0; i < 8; i++) await act("pick-0");
  for (const j of [0, 1]) {
    const input = find("[name=p" + j + "]");
    const file = new w.File(
      [readFileSync("creative/art/ticket.jpg")],
      "sample.jpg",
      { type: "image/jpeg" },
    );
    Object.defineProperty(input, "files", { value: [file] });
    input.dispatchEvent(new w.Event("change", { bubbles: true }));
    await wait();
  }
  await tap("[name=permission]");
  await next();
  const saved = JSON.parse(w.sessionStorage.getItem("draft-anniversary"));
  assert.equal(saved.current, "photos");
  assert.equal(saved.form.photos, undefined);
  assert.equal(saved.form.email, undefined);
  const names = doc.querySelectorAll("[name=name]");
  names[0].value = "Ari";
  names[1].value = "Jo";
  await next();
  fill("pet", "Max");
  await act("add");
  fill("extra", "Kim");
  await next();
  fill("animal", "Black Labrador");
  await next();
  await act("pick-1");
  await act("surprise");
  await next();
  await next();
  fill("email", "qa@example.com");
  await next();
  await act("tier-bundle");
  assert.match(doc.body.textContent, /A message/);
  assert.match(doc.body.textContent, /96.70/);
  assert.equal(w.sessionStorage.getItem("draft-anniversary"), null);
  await act("bundle");
  await act("review-order");
  assert.match(doc.body.textContent, /74.80/);
  await act("cancel");
  await act("review-order");
  await act("success");
  await act("approve");
  assert.match(doc.body.textContent, /Delivery preview/);
  assert.match(find("video").src, /^data:video/);
});
test("Ad variants reference valid campaigns, first questions, creative IDs and correctly sized PNGs", async () => {
  const manifest = JSON.parse(readFileSync("ads/formats/manifest.json"));
  assert.equal(manifest.length, 12 * Object.keys(catalog()).length);
  for (const r of manifest) {
    const u = new URL(r.destination);
    assert.equal(u.hash, "#make");
    assert.equal(u.searchParams.get("c"), r.campaign);
    assert.ok(Object.hasOwn(roles, r.role));
    assert.equal(u.searchParams.get("for"), r.role);
    assert.equal(u.searchParams.get("utm_content") + ".png", r.asset);
    const m = await sharp("ads/formats/" + r.asset).metadata();
    assert.equal(m.width, 1080);
    assert.equal(m.height, r.height);
  }
});

test("A fresh page restores only opted-in answers and Start over clears the tab", async (t) => {
  const html = readFileSync("Preview.html", "utf8");
  const key = "draft-birthday";
  async function open(saved) {
    const dom = new JSDOM(html, {
      url: "https://test.invalid/Preview.html?c=birthday#make",
      runScripts: "dangerously",
      beforeParse(w) {
        w.scrollTo = () => {};
        if (saved) w.sessionStorage.setItem(key, saved);
      },
    });
    t.after(() => dom.window.close());
    const { document, sessionStorage } = dom.window;
    const tick = () => new Promise((r) => setTimeout(r, 15));
    await tick();
    return {
      document,
      read: () => sessionStorage.getItem(key),
      async tap(k) {
        const el = document.querySelector('[data-act="' + k + '"]');
        assert.ok(el, k);
        el.click();
        await tick();
      },
    };
  }
  const first = await open();
  await first.tap("role-child");
  assert.equal(first.read(), null);
  await first.tap("back");
  first.document.querySelector("[name=remember]").click();
  await first.tap("role-child");
  for (const k of [0, 1, 1, 0]) await first.tap("pick-" + k);
  const snapshot = first.read();
  const second = await open(snapshot);
  await second.tap("resume");
  assert.match(second.document.querySelector("main").textContent, /Dinosaurs/);
  const third = await open(snapshot);
  await third.tap("restart");
  assert.equal(third.read(), null);
  assert.ok(third.document.querySelector('[data-act="role-child"]'));
});
