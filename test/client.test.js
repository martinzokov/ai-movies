import { test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { studio } from "../server.js";
test("Ad deep link through the actual form, decline, checkout and approval", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "client-"));
  const s = studio({ dir }),
    server = s.app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const origin = "http://127.0.0.1:" + server.address().port;
  const dom = new JSDOM(readFileSync("public/index.html", "utf8"), {
    url: origin + "/?c=christmas&for=child&utm_content=creative1#make",
  });
  t.after(() => {
    server.close();
    s.close();
    dom.window.close();
    rmSync(dir, { recursive: true, force: true });
  });
  for (const k of [
    "document",
    "window",
    "location",
    "localStorage",
    "FormData",
  ])
    globalThis[k] = dom.window[k];
  window.scrollTo = () => {};
  const send = globalThis.fetch;
  globalThis.fetch = (url, ...args) => send(origin + url, ...args);
  await import("../public/app.js");
  const find = async (selector) => {
    for (let i = 0; i < 80; i++) {
      const el = document.querySelector(selector);
      if (el) return el;
      await new Promise((r) => setTimeout(r, 10));
    }
    throw Error(
      selector + " unavailable " + document.body.textContent.slice(0, 400),
    );
  };
  const click = async (selector) => {
    (await find(selector)).click();
    await new Promise((r) => setTimeout(r, 20));
  };
  const input = async (name, val) => {
    (await find('[name="' + name + '"]')).value = val;
  };
  const submit = () => click("form button:not([type])");
  const act = (k) => click('[data-act="' + k + '"]');
  const pick = async (n) => act("pick-" + n);
  for (const n of [0, 1, 1, 0, 0, 0, 0, 0, 0]) await pick(n);
  await act("skip-photos");
  await input("name", "Ari");
  await click("[name=permission]");
  await submit();
  await submit();
  await input("sidekick", "Bear");
  await submit();
  await pick(1);
  await input("memory", "A walk");
  await input("note", "For you");
  await submit();
  await act("yes-music");
  await submit();
  await submit();
  await act("next-page");
  assert.match(document.body.textContent, /Dinosaurs/);
  await act("no-book");
  await input("email", "test@example.com");
  await submit();
  await act("tier-0");
  await act("review-order");
  await click("[data-act=decline]");
  assert.match((await find("#notice")).textContent, /declined/);
  await click("[data-act=success]");
  await click("[data-act=approve]");
  assert.match(document.body.textContent, /Making your film/);
  const o = await (await fetch("/order/" + location.hash.split("/")[1])).json();
  assert.equal(o.source, "creative1");
  assert.equal(o.total, 6280);
  window.location.hash = "";
  await new Promise((r) => setTimeout(r, 20));
});
