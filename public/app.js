import {
  roles,
  questions,
  options,
  labels,
  money,
  price,
  deadline,
} from "./model.js";
const root = document.querySelector("#app"),
  notice = document.querySelector("#notice");
const query = new URLSearchParams(location.search);
const e = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const api = async (path, data) => {
  const r = await fetch(
    path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const value = await r.json();
  if (!r.ok) throw Error(value.message);
  return value;
};
const { campaigns, mode } = await api("/config");
const slug = Object.hasOwn(campaigns, query.get("c"))
    ? query.get("c")
    : "birthday",
  c = campaigns[slug];
const local = "order-" + slug;
const asset = (i) => "/art/" + slug + "?i=" + i;
const $ = (s) => root.querySelector(s);
const href = "/?c=" + slug;
const begin =
  '<a class="btn" href="#make">Make my free poster <span>↗</span></a>';
const button = (a, t, cls = "") =>
  `<button type="button" data-act="${a}" class="${cls}">${e(t)}</button>`;
function layout(html, home = false, guest = false) {
  document.title = c.brand + " · " + c.occasion;
  document.documentElement.style.setProperty("--accent", c.accent);
  root.innerHTML = `<header><a class="logo" href="${href}"><i>✦</i> ${e(c.brand)}</a>${
    guest
      ? ""
      : `<nav>${home ? '<a href="#how">How it works</a><a href="#pricing">Pricing</a>' : ""}<select id="season" aria-label="Occasion">${Object.entries(
          campaigns,
        )
          .map(
            ([k, v]) =>
              `<option value="${k}" ${k === slug ? "selected" : ""}>${e(v.occasion)}</option>`,
          )
          .join("")}</select></nav>`
  }</header>
 <main class="${home ? "wide" : "panel"}">${html}</main>
 <footer>✦ &nbsp; Local studio · ${mode === "stripe" ? "Stripe test mode" : "Demo payments"} · No emails sent${guest ? "" : " · Use fictional data"}</footer>`;
  if ($("#season"))
    $("#season").onchange = (ev) => (location.href = "/?c=" + ev.target.value);
}
function home() {
  const last = localStorage.getItem(local);
  layout(
    `<section class="hero"><div><div class="tag">Personalised films &nbsp; / &nbsp; ${e(c.occasion)}</div>
 <h1>${e(c.title)}<br><em>${e(c.ending)}</em></h1>
 <p class="intro">${e(c.intro)}</p>${begin}
 <p class="small">No card needed · Films from ${money(c, c.tiers[0][2])}</p>
 ${last ? `<a href="#order/${last}">Return to my last order →</a>` : ""}</div>
 <figure><div class="film"><img src="${asset(0)}" alt="Hot air balloons drifting above a mountain lake at dusk"><button data-act="sample" aria-label="Play sample" class="play">▶</button></div>
 <figcaption><b>${e(c.sample[0])}</b><span>Play sample &nbsp; · &nbsp; 0:12</span></figcaption></figure></section>
 ${deadline(c) ? `<p class="tag">${e(deadline(c))}</p>` : ""}
 <section id="how"><div class="tag">From memory to movie</div><h2>How it works</h2>
 <div class="grid">${[
   [
     "Tell the story",
     "Choose the cast and share one detail only you remember.",
   ],
   [
     "See the poster",
     "Preview your title and optional photos for free. Pick a length if you like it.",
   ],
   [
     "Give the premiere",
     "Approve the words, then download your film or send a private viewing link.",
   ],
 ]
   .map(
     ([t, p], j) =>
       `<article><img src="${asset(j + 1)}" alt=""><h3>0${j + 1} &nbsp; ${t}</h3><p>${p}</p></article>`,
   )
   .join("")}</div></section>
 <section id="pricing"><div class="tag">One payment · Digital delivery</div><h2>Choose your running time</h2><div class="grid">${c.tiers.map(([name, secs, n]) => `<article class="price"><h3>${e(name)}</h3>${secs} seconds<strong>${money(c, n)}</strong></article>`).join("")}</div>
 <p>Includes two people, illustrated title cards, music and a gift link. Additional cast members cost ${money(c, c.extraCast)} each. Optional extras appear after your preview.</p>${begin}</section>
 <details><summary>What will I get in this demo?</summary><p>A captioned keepsake with music and your photos on illustrated backgrounds. This local version uses title cards, without AI character animation or narration. You can simulate a full refund from your order page.</p></details>
 <details><summary>Who sees my photos?</summary><p>Files stay in the local studio until its data is removed. Anyone with the viewing link can watch and save the film. Use only fictional test material.</p></details>
 <dialog><video controls playsinline preload="none" src="/samples/${slug}.mp4"></video>${button("close", "Close sample", "quiet")}</dialog>`,
    true,
  );
  if (["#how", "#pricing"].includes(location.hash))
    $(location.hash).scrollIntoView();
}
let timer,
  step = 0,
  form = {
    slug,
    names: [""],
    answers: [],
    photos: [],
    source: query.get("utm_content"),
  },
  owner,
  order,
  selection;
function wizard() {
  const qs = questions(form.role, c);
  let field = "",
    title = "",
    hint = "",
    next = "Continue →";
  const input = (name, v = "", max = 70, placeholder = "") =>
    `<input name="${name}" maxlength="${max}" required pattern=".*\\S.*" placeholder="${e(placeholder)}" value="${e(v)}">`;
  if (step === 0) {
    title = "Who is this for?";
    field = Object.entries(roles)
      .map(([k, v]) => button("role-" + k, v + "  →", "choice"))
      .join("");
    next = "";
  } else if (step <= 3) {
    const [t, a] = qs[step - 1];
    title = t;
    field =
      (Array.isArray(a)
        ? a.map((v, j) => button("pick-" + j, v, "choice")).join("")
        : "") +
      input(
        "answer",
        form.answers[step - 1],
        70,
        Array.isArray(a) ? "Or write your own" : a,
      );
  } else if (step === 4) {
    title = "Who stars in the film?";
    hint =
      "Up to four first names. Two included, then " +
      money(c, c.extraCast) +
      " each.";
    field =
      form.names
        .map((n, j) => `<label>Star ${j + 1}${input("name", n, 20)}</label>`)
        .join("") +
      (form.names.length < 4 ? button("add", "+ Add a star", "quiet") : "") +
      (form.names.length > 1 ? button("remove", "Remove last", "quiet") : "");
  } else if (step === 5) {
    title = c.prompt;
    field = `<label>One moment${input("memory", form.memory, 110, c.sample[1])}</label><label>Your dedication${input("note", form.note, 90, c.sample[2])}</label>`;
  } else if (step === 6) {
    title = "Add a photo for each star";
    hint =
      "Optional · JPEG, PNG or WebP up to 2 MB each. The demo crops them square. Use fictional images only.";
    field =
      form.names
        .map(
          (n, j) =>
            `<label>${e(n)}<input name="p${j}" type="file" accept="image/jpeg,image/png,image/webp"></label>${form.photos[j] ? button("clear-" + j, "Remove saved photo", "quiet") : ""}`,
        )
        .join("") +
      `<label class="line"><input name="permission" type="checkbox" required ${form.permission ? "checked" : ""}>I’m an adult with permission for these details and images, including guardian permission for any child.</label>`;
  } else {
    title = "Where should the preview go?";
    hint = "Demo inbox only. Use a fictional address. Nothing will be sent.";
    field = `<label>Email<input name="email" type="email" required maxlength="254" placeholder="alex@example.com" value="${e(form.email)}"></label>`;
    next = "See my free poster →";
  }
  layout(
    `<div class="row">${button("back", "← Back", "quiet")}<div class="tag">${step + 1} / 8 · ${e(c.occasion)}</div></div><progress max="8" value="${step + 1}"></progress><h2>${e(title)}</h2><p>${e(hint)}</p><form>${field}${next ? `<button>${next}</button>` : ""}</form>`,
  );
}
function capture() {
  const d = new FormData($("form"));
  if (step === 4) form.names = d.getAll("name");
  if (step === 5)
    Object.assign(form, { memory: d.get("memory"), note: d.get("note") });
  if (step === 7) form.email = d.get("email");
  if (step >= 1 && step <= 3) form.answers[step - 1] = d.get("answer");
}
function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error("File could not be read"));
    reader.readAsDataURL(file);
  });
}
async function submit() {
  capture();
  if (step === 6) {
    form.permission = true;
    for (const [j] of form.names.entries()) {
      const f = $("[name=p" + j + "]").files[0];
      if (f?.size > 2000000) throw Error("Choose a photo under 2 MB");
      if (f) form.photos[j] = await readFile(f);
    }
  }
  if (step === 7) {
    const result = await api("/preview", {
      ...form,
      photos: form.photos.filter(Boolean),
    });
    localStorage.setItem(local, result.owner);
    location.hash = "order/" + result.owner;
    return;
  }
  step++;
  wizard();
}
function preview(o) {
  const cfg = o.config,
    { tier, extras } = selection,
    q = price(cfg, o, tier, extras);
  return `<div class="tag">Your free poster</div><h2>Ready for the screen?</h2>
 <img class="poster" src="/media/${owner}/poster.png" alt="Poster for ${e(o.names.join(" and "))}">
 <p>${e(o.memory)}</p>${form.email ? button("revise", "Edit answers", "quiet") : ""}
 <h3>Film length</h3>${cfg.tiers.map(([n, s, p], j) => `<label class="line"><input type="radio" name="tier" value="${j}" ${tier === j ? "checked" : ""}>${e(n)} · ${s}s <b>${money(cfg, p)}</b></label>`).join("")}
 <h3>Optional extras</h3>${options(o.role)
   .map(
     (k) =>
       `<label class="line"><input type="checkbox" name="extra" value="${k}" ${extras.includes(k) ? "checked" : ""}>${labels[k]} <b>${money(cfg, cfg[k])}</b></label>`,
   )
   .join("")}
 <p>Both together for ${money(cfg, cfg.bundle)} · applied automatically</p>
 <p>Additional cast ${money(cfg, q.cast)} · Extras ${money(cfg, q.add)}</p><h3>One-time total &nbsp; ${money(cfg, q.total)}</h3>
 <p>Captioned film with music. Review your script before rendering.</p>
 ${button("success", mode === "demo" ? "Simulate payment · " + money(cfg, q.total) : "Open Stripe test checkout")}
 ${mode === "demo" ? button("decline", "Test decline", "quiet") + button("cancel", "Cancel", "quiet") : ""}`;
}
function paint(o) {
  const base = "/media/" + owner + "/",
    gift = location.origin + href + "#gift/" + o.gift;
  let html = "";
  switch (o.state) {
    case "preview":
      html = preview(o);
      break;
    case "review":
      html = `<div class="tag">Payment confirmed</div><h2>Final script check</h2><img class="poster" alt="Poster" src="${base}poster.png"><label>One scene per line · 2–10 lines, up to 120 characters each<textarea id="script" rows="8">${e(o.script)}</textarea></label>
 ${o.extras.includes("letter") ? `<label>Closing letter · required before approval<textarea id="letter" maxlength="400">${e(o.letter)}</textarea></label>` : ""}
 <p>Approval locks your script and starts production.</p>${button("edit", "Save changes", "quiet")}${button("approve", "Approve & make film")}`;
      break;
    case "starting":
    case "pending":
      html =
        "<h2>Waiting for payment</h2><p>Only a verified Stripe test event can confirm your order.</p>" +
        (o.checkoutUrl
          ? `<a class="btn" href="${e(o.checkoutUrl)}">Resume checkout</a>`
          : "");
      break;
    case "failed":
      html =
        "<h2>Render paused</h2><p>Check FFmpeg, then retry at no charge.</p>" +
        button("retry", "Retry rendering");
      break;
    case "ready":
      html = `<div class="tag">Your premiere</div><h2>${e(o.names.join(" & "))}</h2>
 <video controls playsinline src="${base}movie.mp4"></video>
 <p>${["movie.mp4", "poster.png", ...(o.extras.includes("book") ? ["book.pdf"] : []), ...(o.extras.includes("music") ? ["music.mp3"] : [])].map((n) => `<a download="${n}" href="${base + n}">↓ ${n}</a>`).join(" &nbsp; ")}</p>
 <h3>Surprise link</h3><p>Anyone with this link can watch. Keep your own order address private. This demo link works on this computer.</p>
 <input aria-label="Gift link" readonly value="${gift}">${button("copy", "Copy link")} <a href="${gift}">Open gift</a> ${button("rotate", "Replace link", "quiet")}`;
      break;
    case "refunded":
      html =
        "<h2>Refund complete</h2><p>All hosted files and gift links have been disabled.</p>";
      break;
    default:
      html =
        "<h2>Making your film…</h2><p>Script approved. This page updates automatically.</p>";
  }
  layout(
    html +
      `<details><summary>Demo inbox · ${e(o.email)} (${o.mail.length})</summary>${o.mail.map((m) => `<h3>${e(m.subject)}</h3><p>${e(m.body)}</p>`).join("")}</details><small>Order ${o.id} ${o.paidAt ? " · " + money(o.config, o.total) : ""}</small>` +
      (o.paidAt && o.state !== "refunded" && o.mode === "demo"
        ? button("refund", "Simulate refund", "quiet")
        : ""),
  );
}
async function refresh() {
  const t = owner;
  const data = await api("/order/" + t);
  if (location.hash !== "#order/" + t) return;
  if (!order || order.state !== data.state) {
    order = data;
    paint(order);
  }
  if (["pending", "starting", "rendering", "queued"].includes(data.state))
    timer = setTimeout(() => safe(refresh), 2000);
}
async function route() {
  clearTimeout(timer);
  window.scrollTo(0, 0);
  const [name, t] = location.hash.slice(1).split("/");
  if (name === "make") {
    step = 0;
    if (Object.hasOwn(roles, query.get("for"))) {
      form.role = query.get("for");
      step = 1;
    }
    wizard();
  } else if (name === "order") {
    root.innerHTML = "";
    owner = t;
    order = null;
    selection = { tier: 0, extras: [] };
    await refresh();
  } else if (name === "gift") {
    root.innerHTML = "";
    const g = await api("/gift/" + t);
    layout(
      `<div class="tag">A film for you</div><h2>${e(g.title)}</h2><video controls playsinline src="/media/${t}/movie.mp4?gift=1"></video>`,
      false,
      true,
    );
  } else home();
}
async function action(a) {
  if (a === "sample") {
    const player = $("dialog video");
    $("dialog").showModal();
    $("dialog").onclose = () => player.pause();
    player.currentTime = 0;
    await player.play();
    return;
  }
  if (a === "close") return $("dialog").close();
  if (a === "revise") {
    query.delete("for");
    location.hash = "make";
    return;
  }
  if (a === "back") {
    if (!step) {
      location.hash = "";
      return;
    }
    capture();
    step--;
    wizard();
    return;
  }
  if (a.startsWith("role-")) {
    const r = a.slice(5);
    if (form.role !== r) form.answers = [];
    form.role = r;
    step++;
    wizard();
    return;
  }
  if (a.startsWith("pick-")) {
    form.answers[step - 1] = questions(form.role, c)[step - 1][1][
      Number(a.slice(5))
    ];
    step++;
    wizard();
    return;
  }
  if (["add", "remove"].includes(a)) {
    capture();
    if (a === "add") form.names.push("");
    else {
      form.names.pop();
      form.photos.length = form.names.length;
    }
    wizard();
    return;
  }
  if (a.startsWith("clear-")) {
    delete form.photos[Number(a.slice(6))];
    wizard();
    return;
  }
  if (a === "copy") {
    await navigator.clipboard.writeText($("[readonly]").value);
    notice.textContent = "Gift link copied";
    return;
  }
  if (
    ["refund", "rotate"].includes(a) &&
    !confirm("This disables the current gift link. Continue?")
  )
    return;
  const checkout = ["success", "decline", "cancel"].includes(a);
  const result = await api(
    "/order/" + owner + "/" + (checkout ? "checkout" : a),
    checkout
      ? { ...selection, result: a }
      : { script: $("#script")?.value, letter: $("#letter")?.value },
  );
  if (result.url) location.href = result.url;
  else if (result.message) notice.textContent = result.message;
  else {
    order = result;
    paint(order);
    window.scrollTo(0, 0);
    clearTimeout(timer);
    await refresh();
    if (a === "edit") notice.textContent = "Changes saved";
  }
}
let busy = false;
async function safe(fn) {
  if (busy) return;
  busy = true;
  notice.textContent = "";
  try {
    await fn();
  } catch (err) {
    notice.textContent = err.message;
    if (!root.innerHTML) layout("<h2>Link unavailable</h2>");
  } finally {
    busy = false;
  }
}
root.onclick = (ev) => {
  const b = ev.target.closest("[data-act]");
  if (b) safe(() => action(b.dataset.act));
};
root.onsubmit = (ev) => {
  ev.preventDefault();
  safe(submit);
};
root.onchange = (ev) => {
  const { name, value, checked } = ev.target;
  if (name === "tier") selection.tier = Number(value);
  else if (name === "extra")
    selection.extras = checked
      ? [...selection.extras, value]
      : selection.extras.filter((x) => x !== value);
  else return;
  paint(order);
  $("[name=" + name + '][value="' + value + '"]').focus({
    preventScroll: true,
  });
};
window.onhashchange = () => safe(route);
safe(route);
