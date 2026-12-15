import {
  roles,
  chapters,
  avatar,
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
  let last;
  try {
    last = localStorage.getItem(local);
  } catch {}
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
  owner,
  order,
  selection,
  pageIndex = 0;
const startForm = () => ({
  slug,
  names: [""],
  photos: [],
  details: {},
  source: query.get("utm_content"),
  picks: [],
  extraNames: [],
});
let form = startForm(),
  current = "role";
const flow = () => questions(form.role, c, form.details);
const roleImages = {
  child: "bear",
  partner: "ticket",
  family: "reaction",
  friend: "cake",
  other: "reveal",
};
const artFor = (role) => "/examples/" + (roleImages[role] || "reveal") + ".jpg";
const sampleAudio = () => `/samples/${slug}.mp4`;
const entry = "draft-" + slug;
const readDraft = () => {
  try {
    return JSON.parse(window.sessionStorage.getItem(entry));
  } catch {
    return null;
  }
};
function saveDraft() {
  try {
    if (!form.remember) {
      window.sessionStorage.removeItem(entry);
      return;
    }
    const { photos, email, permission, ...safeDraft } = form;
    window.sessionStorage.setItem(
      entry,
      JSON.stringify({
        form: safeDraft,
        current: photos.some(Boolean) ? "photos" : current,
      }),
    );
  } catch {
    notice.textContent = "This browser could not save your progress.";
  }
}
const input = (name, v = "", max = 60, placeholder = "", required = true) =>
  `<input aria-label="${e(name)}" name="${name}" maxlength="${max}" ${required ? 'required pattern=".*\\S.*"' : ""} placeholder="${e(placeholder)}" value="${e(v)}">`;
const checked = (x) => (x ? "checked" : "");
const pickText = (k, opts) =>
  `<select name="${k}" aria-label="${k}">${opts.map((t, i) => `<option value="${i}" ${String(i) === form.details[k] ? "selected" : ""}>${e(t)}</option>`).join("")}</select>`;
const chips = (values, action = "pick") =>
  values.map((v, j) => button(action + "-" + j, v, "choice")).join("");
const picture = (o) =>
  o.photos?.length
    ? o.photos[0]
    : "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(avatar(o.details));
function buildOrder() {
  const d = form.details,
    child = form.role === "child";
  const names = [...form.names, ...form.extraNames]
    .map((n) => n.trim())
    .filter(Boolean);
  const answers = child
    ? [d.age, d.world, d.sidekick]
    : form.role === "partner"
      ? [d.years, d.place, d.turn]
      : [d.connection, d.place, d.ritual];
  return {
    slug,
    role: form.role,
    names,
    answers,
    photos: form.photos.filter(Boolean),
    permission: form.permission,
    email: form.email,
    details: d,
    memory: form.memory || d.ritual || d.favourite || d.feeling,
    note: form.note || d.feeling,
    source: form.source,
    reminders: form.reminders,
    selection: { ...selection },
  };
}
function wizard() {
  const path = flow(),
    idx = path.findIndex((q) => q.key === current),
    q = path[idx],
    d = form.details,
    child = form.role === "child",
    lead = form.names[0] || "your star";
  let title = q.title,
    field = "",
    hint = "",
    next = "Continue →";
  const id = q.key;
  if (q.choices) {
    field =
      chips(q.choices) +
      `<details ${d[id] && !q.choices.includes(d[id]) ? "open" : ""}><summary>Write my own</summary>${input("answer", d[id] || "", 50, "Your detail", false)}<button>Use my answer</button></details>`;
    next = "";
    if (id === "occasion")
      hint = "Your poster is free. You can change any answer before ordering.";
    if (id === "feeling") hint = "We’ll use this for the ending.";
  } else
    switch (id) {
      case "role":
        title = "Who will open this gift?";
        hint = "Free poster · No card needed";
        field = Object.entries(roles)
          .map(
            ([k, v]) =>
              `<button type="button" class="choice role" data-act="role-${k}"><img src="${artFor(k)}" alt="">${e(v)} <span>→</span></button>`,
          )
          .join("");
        next = "";
        break;
      case "photos":
        title = "Give the story a face";
        hint =
          "Optional · Choose clear, front-facing portraits, up to 2 MB each. Use fictional images for this demo.";
        field =
          form.names
            .map(
              (n, j) =>
                `<label>${j ? "You" : "The lead"}<input name="p${j}" type="file" accept="image/jpeg,image/png,image/webp"></label><div id="photo${j}">${form.photos[j] ? '<img class="thumb" src="' + form.photos[j] + '" alt="Selected portrait">' + button("clear-" + j, "Remove", "quiet") : ""}</div>`,
            )
            .join("") +
          `<p id="photo-count"></p><label class="line"><input type="checkbox" name="permission" ${checked(form.permission)}>I’m an adult authorised to use these details and pictures, with guardian permission for any child.</label><p>Only selected pictures go to this local studio. They appear as square portraits.</p>` +
          button(
            "skip-photos",
            "Continue without photos · make an avatar",
            "quiet",
          );
        next = "Use selected photos";
        break;
      case "name":
        title = child
          ? "What’s the hero’s name?"
          : "Whose names go in the titles?";
        field = form.names
          .map(
            (n, j) =>
              `<label>${j ? "Your first name" : "First name"}${input("name", n, 20)}</label>`,
          )
          .join("");
        if (d.noPhoto)
          field +=
            '<label class="line"><input type="checkbox" name="permission" required ' +
            checked(form.permission) +
            ">I’m an adult with permission to use these details, including guardian permission where needed.</label>";
        break;
      case "appearance":
        title = "Design a stand-in for " + lead;
        hint = "You can change this illustration before ordering.";
        field = `<img class="thumb" id="avatar" src="${picture(form)}" alt="Avatar"><label>Skin tone ${pickText("skin", ["Light", "Medium", "Brown", "Deep"])}</label><label>Hair ${pickText("hair", ["Dark", "Brown", "Blond", "Red", "Silver"])}</label><label class="line"><input type="checkbox" name="glasses" ${checked(d.glasses === "yes")}>Glasses</label>`;
        break;
      case "sidekick":
        title = "What’s the name of the companion?";
        hint = d.companion;
        field =
          input("sidekick", d.sidekick, 30, "A name or nickname", false) +
          button("anonymous", "Use the companion type", "quiet");
        break;
      case "cast":
        title = "Who else gets a part?";
        hint =
          "Two people included. Each additional person costs " +
          money(c, c.extraCast) +
          ". Pets are free.";
        field =
          `<label>Pet name (optional)${input("pet", d.pet, 20, "e.g. Pip", false)}</label>` +
          form.extraNames
            .map(
              (n, i) =>
                `<label>Extra star ${i + 1}${input("extra", n, 20)}</label>`,
            )
            .join("") +
          (form.extraNames.length + form.names.length < 4
            ? button("add", "+ Add a person", "quiet")
            : "") +
          (form.extraNames.length
            ? button("remove", "Remove last", "quiet")
            : "") +
          `<p>Cast surcharge · ${money(c, Math.max(0, form.names.length + form.extraNames.length - 2) * c.extraCast)}</p>`;
        break;
      case "animal":
        title = "How would you describe " + d.pet + "?";
        field = input("animal", d.animal, 40, "A black Labrador");
        break;
      case "memory": {
        title = "What absolutely has to be in " + lead + "’s film?";
        hint = c.prompt;
        const prompts = child
          ? ["Favourite snack", "Bedtime ritual", "A funny saying"]
          : ["Our song", "Nickname", "Sunday ritual", "A shared dream"];
        field =
          `<div class="prompts">${prompts.map((p, i) => button("prompt-" + i, p, "quiet")).join("")}</div><label>One moment${input("memory", form.memory, 110, child ? lead + " never goes anywhere without " + d.sidekick : c.sample[1], false)}</label><label>Closing note${input("note", form.note, 90, d.feeling, false)}</label>` +
          button("surprise", "Surprise me", "quiet");
        break;
      }
      case "music":
        title = "Keep the music after the credits?";
        hint =
          "The score is included in the film. Get the instrumental MP3 separately for " +
          money(c, c.music) +
          ".";
        field =
          '<p>Listen to the sample score</p><audio controls src="' +
          sampleAudio() +
          '"></audio>' +
          button(
            "yes-music",
            "Include the MP3 · " + money(c, c.music),
            "choice",
          ) +
          button("no-music", "Just the film", "choice");
        next = "";
        break;
      case "pronunciation":
        title = "How do you say the names?";
        hint =
          [...form.names, ...form.extraNames, d.sidekick, d.pet]
            .filter(Boolean)
            .join(" · ") +
          ". Saved as production notes. This demo uses captions.";
        field = input(
          "pronunciation",
          d.pronunciation,
          60,
          "Pronunciation notes (optional)",
          false,
        );
        next = "Sounds right →";
        break;
      case "characters":
        title = "Meet the cast";
        hint =
          "Here’s how the portraits will appear. This demo uses your pictures or a simple illustrated stand-in.";
        field = `<div class="cast">${(form.photos.length
          ? form.photos
          : [picture(form)]
        )
          .filter(Boolean)
          .map((p) => '<img class="thumb" src="' + p + '" alt="Cast">')
          .join(
            "",
          )}</div><h3>${e(buildOrder().names.join(" & "))}</h3><p>${e(d.tone)} · ${e(d.occasion)}</p>`;
        break;
      case "book": {
        const pages = chapters(buildOrder()),
          [heading, text] = pages[pageIndex];
        title = "A page from " + lead + "’s story";
        field =
          `<article class="book"><img src="${asset(pageIndex % 4)}" alt=""><h3>${e(heading)}</h3><p>${e(text)}</p><div class="row">${button("prev", "←", "quiet")}${pageIndex + 1} / ${pages.length}${button("next-page", "→", "quiet")}</div></article><p>Story excerpt · The downloadable PDF follows the approved script.</p>` +
          button(
            "yes-book",
            "Include the PDF · " + money(c, c.book),
            "choice",
          ) +
          button("no-book", "Skip the book", "choice");
        next = "";
        break;
      }
      case "email":
        title = "Your invitation is ready";
        hint = "See the opening scene and keep a link to your free poster.";
        field = `<div class="ticket"><div class="tag">Admit one · ${e(d.occasion)}</div><h3>${e(form.names.join(" & "))}</h3>Free preview · No card required</div><label>Demo inbox<input name="email" type="email" required maxlength="254" placeholder="alex@example.com" value="${e(form.email)}"></label><label class="line"><input type="checkbox" name="reminders" ${checked(form.reminders)}>Add up to three reminders to the demo inbox, plus one before a configured cutoff.</label><p>Use a fictional address. No external email is sent.</p>`;
        next = "See my preview →";
        break;
      case "duration":
        title = "How long is the film?";
        hint =
          "Choose a starting point. Review the poster, change the length and remove extras before checkout.";
        field = tickets(c, buildOrder());
        next = "";
        break;
    }
  const intro =
    idx <= 1
      ? '<label class="line small"><input name="remember" type="checkbox" ' +
        checked(form.remember) +
        ">Remember answers in this tab until I finish. Photos and email excluded.</label>"
      : "";
  layout(
    `<div class="row">${button("back", "← Back", "quiet")}<div class="tag">${idx + 1} / ${path.length} · ${e(d.occasion || c.occasion)}</div></div><progress max="${path.length}" value="${idx + 1}"></progress><h2 tabindex="-1">${e(title)}</h2><p>${e(hint)}</p><form>${field}${next ? `<button>${next}</button>` : ""}</form>${intro}${form.remember ? button("forget", "Forget saved progress", "quiet") : ""}`,
  );
  window.scrollTo(0, 0);
  $("h2").focus({ preventScroll: true });
  if (id === "photos") photoCount();
}
function tickets(cfg, o) {
  const last = cfg.tiers.length - 1;
  return ["bundle", ...cfg.tiers.map((_, i) => last - i)]
    .map((k) => {
      const pack = k === "bundle",
        idx = pack ? last : k;
      const extras = pack ? options(o.role) : form.picks;
      const q = price(cfg, o, idx, extras);
      return `<button type="button" class="choice ticket" data-act="tier-${k}"><b>${pack ? "Complete gift" : e(cfg.tiers[idx][0])} · ${cfg.tiers[idx][1]}s</b> <strong>${money(cfg, q.total)}</strong><small>${pack ? "Film + both extras" : extras.length ? "Includes your selected extras" : "Film and poster"}${q.cast ? " · Includes cast fee" : ""}</small></button>`;
    })
    .join("");
}
function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error("File could not be read"));
    reader.readAsDataURL(file);
  });
}
function photoCount() {
  const n = form.photos.filter(Boolean).length;
  $("#photo-count").textContent = n
    ? n + " photo" + (n === 1 ? "" : "s") + " selected"
    : "No pictures selected";
}
function capture() {
  const data = new FormData($("form")),
    d = form.details;
  if (current === "name") {
    form.names = data.getAll("name").map((x) => x.trim());
    if (d.noPhoto) form.permission = data.has("permission");
  }
  if (current === "cast") {
    form.extraNames = data.getAll("extra").map((x) => x.trim());
    const pet = data.get("pet").trim();
    if (pet !== d.pet) delete d.animal;
    d.pet = pet;
  }
  if (current === "appearance")
    Object.assign(d, {
      skin: data.get("skin"),
      hair: data.get("hair"),
      glasses: data.has("glasses") ? "yes" : "no",
    });
  if (current === "memory") {
    form.memory = data.get("memory").trim();
    form.note = data.get("note").trim();
  }
  if (current === "email") {
    form.email = data.get("email").trim();
    form.reminders = data.has("reminders");
  }
  if (["pronunciation", "animal", "sidekick"].includes(current))
    d[current] = data.get(current).trim();
}
function move(by = 1) {
  const path = flow(),
    index = path.findIndex((q) => q.key === current) + by;
  if (index < 0) {
    location.hash = "";
    return;
  }
  current = path[index].key;
  pageIndex = 0;
  saveDraft();
  wizard();
}
function answer(value) {
  if (!value.trim()) throw Error("Enter a detail or choose an answer.");
  const d = form.details;
  if (d[current] !== value) {
    const dep = {
      interest: "favourite",
      strength: "moment",
      meeting: "place",
      spark: "turn",
      laugh: "joke",
      ritual: "together",
      companion: "sidekick",
    }[current];
    if (dep) delete d[dep];
  }
  d[current] = value.trim();
  move();
}
async function submit() {
  if ($("[name=answer]")) return answer($("[name=answer]").value);
  capture();
  if (current === "sidekick" && !form.details.sidekick)
    throw Error("Enter a name or use the companion type.");
  if (current === "photos") {
    if (!form.photos.some(Boolean))
      throw Error("Select a picture or choose the avatar option.");
    if (!$("[name=permission]").checked)
      throw Error("Confirm permission before continuing.");
    form.permission = true;
    form.details.noPhoto = false;
    for (const k of ["skin", "hair", "glasses"]) delete form.details[k];
  }
  move();
}
async function makePreview(key) {
  const pack = key === "bundle";
  selection = {
    tier: pack ? c.tiers.length - 1 : Number(key),
    extras: pack ? options(form.role) : [...form.picks],
  };
  const payload = buildOrder();
  const save = $("form");
  save.hidden = true;
  save.insertAdjacentHTML(
    "beforebegin",
    '<p role="status">Building the opening scene for ' +
      e(form.names[0]) +
      "…</p>",
  );
  try {
    const result = await api("/preview", payload);
    try {
      localStorage.setItem(local, result.owner);
      window.sessionStorage.removeItem(entry);
    } catch {}
    location.hash = "order/" + result.owner;
  } catch (err) {
    wizard();
    throw err;
  }
}
function preview(o) {
  const cfg = o.config,
    { tier, extras } = selection,
    q = price(cfg, o, tier, extras);
  const list = options(o.role);
  const savings = list.reduce((n, k) => n + cfg[k], 0) - cfg.bundle;
  const receipt = `<div class="receipt"><h3>${e(o.names.join(" & "))}</h3><p>Film · ${cfg.tiers[tier][1]} seconds <b>${money(cfg, cfg.tiers[tier][2])}</b></p><p>Additional cast <b>${money(cfg, q.cast)}</b></p><p>${extras.length === 2 ? "Both extras · Save " + money(cfg, savings) : e(labels[extras[0]] || "Extras")} <b>${money(cfg, q.add)}</b></p><h3>Total <b>${money(cfg, q.total)}</b></h3></div>`;
  if (selection.review)
    return `<div class="tag">Review your order</div>${receipt}<p>One payment · MP4, poster and private viewing link. Check the script before production. This demo uses captions and music.</p>${button("change-order", "← Change options", "quiet")}${button("success", mode === "demo" ? "Simulate payment · " + money(cfg, q.total) : "Open Stripe test checkout")}${mode === "demo" ? button("decline", "Test decline", "quiet") + button("cancel", "Cancel", "quiet") : ""}`;
  const beats = o.details
    ? chapters(o)
    : o.script.split("\n").map((t) => ["Scene", t]);
  const previewText = `<section class="excerpt"><div class="tag">The opening scene</div><h3>${e(beats[0][0])}</h3><p>${e(
    beats
      .slice(0, 3)
      .map((x) => x[1])
      .join(" · "),
  )}</p><details><summary>Read all ${beats.length} chapters</summary><ol>${beats.map(([h, t]) => "<li><b>" + e(h) + "</b><br>" + e(t) + "</li>").join("")}</ol></details></section>`;
  const controls = `<section id="options"><h3>Choose a length</h3>${cfg.tiers.map(([n, s, p], j) => `<label class="line"><input type="radio" name="tier" value="${j}" ${checked(tier === j)}>${e(n)} · ${s}s <b>${money(cfg, p)}</b></label>`).join("")}
 <h3>Make it a set</h3>${button("bundle", (extras.length === 2 ? "Remove both" : "Add both") + " · " + money(cfg, cfg.bundle) + " · Save " + money(cfg, savings), "choice")}
 ${list.map((k) => `<label class="line"><input type="checkbox" name="extra" value="${k}" ${checked(extras.includes(k))}>${labels[k]} <b>${extras.length === 2 ? "Included" : money(cfg, cfg[k])}</b></label>`).join("")}
 <p>Bundle pricing applies when both extras are selected. ${extras.length === 2 ? "Keeping only the book costs " + money(cfg, q.total - q.add + cfg.book) + " total." : ""}</p>${receipt}
 <p>You approve the script first. Your private page includes the film, poster and a separate gift link.</p></section>`;
  return `<div class="tag">Your free poster · ${e(o.details?.occasion || cfg.occasion)}</div><h2>${e(o.names.join(" & "))}</h2>
 <img class="poster" src="/media/${owner}/poster.png" alt="Poster for ${e(o.names.join(" and "))}"><p>Illustrated title cards, captions and music. Your script is editable before rendering.</p>${form.email ? button("revise", "Edit answers", "quiet") : ""}
 ${o.role === "child" ? controls + previewText : previewText + controls}
 ${o.reminders ? button("stop-reminders", "Stop preview reminders", "quiet") : ""}
 <div class="sticky">${button("review-order", "Review order · " + money(cfg, q.total) + " →")}</div>`;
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
    if (!order && data.selection) selection = { ...data.selection };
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
    current = "role";
    if (readDraft() && !form.role) {
      layout(
        "<h2>Pick up where you left off?</h2><p>Your answers are saved in this tab. Choose any photos again.</p>" +
          button("resume", "Resume") +
          button("restart", "Start over", "quiet"),
      );
      return;
    }
    if (Object.hasOwn(roles, query.get("for"))) {
      const role = query.get("for");
      if (!form.role) {
        form.role = role;
        form.names = role === "partner" ? ["", ""] : [""];
      }
      current = "occasion";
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
  if (a === "restart") {
    form = startForm();
    saveDraft();
    return route();
  }
  if (a === "resume") {
    const saved = readDraft();
    if (!saved) return;
    form = saved.form;
    form.photos = [];
    current = ["duration", "email"].includes(saved.current)
      ? "email"
      : saved.current;
    if (
      form.details.noPhoto &&
      flow().findIndex((q) => q.key === current) >
        flow().findIndex((q) => q.key === "name")
    )
      current = "name";
    wizard();
    return;
  }
  if (a === "forget") {
    form.remember = false;
    saveDraft();
    wizard();
    return;
  }
  if (a === "revise") {
    if (order.reminders) await api("/order/" + owner + "/unsubscribe", {});
    query.delete("for");
    location.hash = "make";
    return;
  }
  if (a === "back") {
    capture();
    return move(-1);
  }
  if (a.startsWith("role-")) {
    const role = a.slice(5);
    if (role !== form.role)
      form = {
        ...startForm(),
        remember: form.remember,
        role,
        names: role === "partner" ? ["", ""] : [""],
      };
    move();
    return;
  }
  if (a.startsWith("pick-"))
    return answer(
      flow().find((x) => x.key === current).choices[Number(a.slice(5))],
    );
  if (a === "skip-photos") {
    form.photos = [];
    form.permission = false;
    form.details.noPhoto = true;
    move();
    return;
  }
  if (a.startsWith("clear-")) {
    const i = Number(a.slice(6));
    delete form.photos[i];
    $("#photo" + i).innerHTML = "";
    $("[name=p" + i + "]").value = "";
    photoCount();
    return;
  }
  if (a === "anonymous") {
    form.details.sidekick = form.details.companion;
    move();
    return;
  }
  if (a === "add" || a === "remove") {
    capture();
    if (a === "add") form.extraNames.push("");
    else form.extraNames.pop();
    wizard();
    return;
  }
  if (a.startsWith("prompt-")) {
    const field = $("[name=memory]");
    const phrase = $('[data-act="' + a + '"]').textContent;
    if (!field.value) field.value = phrase + " — ";
    field.focus();
    return;
  }
  if (a === "surprise") {
    capture();
    form.memory = "";
    move();
    return;
  }
  if (a === "prev" || a === "next-page") {
    const len = chapters(buildOrder()).length;
    pageIndex = (pageIndex + (a === "prev" ? -1 : 1) + len) % len;
    wizard();
    return;
  }
  if (/^(yes|no)-/.test(a)) {
    const [choice, k] = a.split("-");
    form.picks = form.picks.filter((x) => x !== k);
    if (choice === "yes") form.picks.push(k);
    move();
    return;
  }
  if (a.startsWith("tier-")) return makePreview(a.slice(5));
  if (a === "bundle") {
    selection.extras = selection.extras.length === 2 ? [] : options(order.role);
    paint(order);
    return;
  }
  if (a === "stop-reminders") {
    form.reminders = false;
    order = await api("/order/" + owner + "/unsubscribe", {});
    paint(order);
    return;
  }
  if (a === "review-order" || a === "change-order") {
    if (a === "review-order")
      await api("/order/" + owner + "/selection", {
        tier: selection.tier,
        extras: selection.extras,
      });
    selection.review = a === "review-order";
    paint(order);
    window.scrollTo(0, 0);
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
  if (result.message && a === "cancel") {
    selection.review = false;
    paint(order);
  }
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
  if (ev.target.name === "remember") {
    form.remember = ev.target.checked;
    saveDraft();
    return;
  }
  if (current === "appearance" && $("#avatar")) {
    capture();
    $("#avatar").src = picture(form);
    return;
  }
  if (ev.target.type === "file")
    return safe(async () => {
      const f = ev.target.files[0],
        i = Number(ev.target.name.slice(1));
      if (!f) return;
      if (f.size > 2000000 || !/^image\/(jpeg|png|webp)$/.test(f.type)) {
        ev.target.value = "";
        throw Error("Use JPEG, PNG or WebP up to 2 MB.");
      }
      form.photos[i] = await readFile(f);
      $("#photo" + i).innerHTML =
        '<img class="thumb" src="' +
        form.photos[i] +
        '" alt="Selected portrait">' +
        button("clear-" + i, "Remove", "quiet");
      photoCount();
    });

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
