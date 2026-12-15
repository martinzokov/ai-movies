import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { esc, lines, label } from "../art.js";
import { catalog } from "../campaigns/index.js";
import { deadline } from "../public/model.js";

const formats = JSON.parse(readFileSync("creative/formats.json"));
const campaigns = catalog(),
  rows = [];
const dir = "ads/formats";
mkdirSync(dir, { recursive: true });
const width = 1080;
const img = async (id, w, h) => {
  const source = sharp("creative/art/" + id + ".jpg");
  const cropped =
    id === "reveal" && h < 500
      ? source.resize(w, w).extract({ left: 0, top: 160, width: w, height: h })
      : source.resize(w, h, { position: id === "rush" ? "top" : "centre" });
  return (
    "data:image/jpeg;base64," + (await cropped.toBuffer()).toString("base64")
  );
};
const layer = async (name, x, y, w, h) =>
  `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${await img(name, w, h)}"/>`;
const fit = (text, center, maxSize, color, maxWidth = 960, maxLines = 2) => {
  for (let size = maxSize; size >= 22; size -= 2) {
    const rows = lines(text, Math.floor(maxWidth / (size * 0.62)));
    if (rows.length <= maxLines)
      return label(
        rows,
        center + size * 0.33 - (rows.length - 1) * size * 0.62,
        size,
        540,
        color,
      );
  }
  throw Error("Shorten ad text: " + text);
};
async function compose(c, f, h) {
  const dark = c.sky[0],
    ivory = "#fff9e9",
    gold = "#ffd887";
  const portrait = h === 1920,
    inset = portrait ? 285 : 0;
  const rect = (x, y, w, h, color, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
  const frame = f.key === "label",
    contrast = f.key === "contrast",
    reaction = f.key === "reaction",
    name = f.key === "name";
  const night = reaction || contrast || name;
  let main = rect(0, 0, 1080, 1350, night ? dark : ivory);
  if (reaction) {
    main +=
      (await layer(f.art, 0, 0, 1080, 1160)) +
      rect(0, 0, 1080, 460, "url(#fade)") +
      fit(f.hook, 133, 76, "white");
    main += fit(f.line, 1040, 42, "white", 920);
  } else if (contrast) {
    main +=
      (await layer(f.art, 0, 123, 1080, 430)) +
      (await layer(f.second, 0, 684, 1080, 430));
    main +=
      fit(f.hook, 61, 56, ivory, 970, 1) + fit(f.line, 617, 54, gold, 970, 1);
  } else if (frame) {
    main +=
      rect(0, 0, 1080, 1350, c.accent) +
      rect(0, 520, 1080, 100, gold) +
      rect(485, 0, 110, 1350, gold) +
      rect(68, 48, 944, 1254, ivory, 30);
    main +=
      fit(f.hook, 155, 73, dark, 874) +
      (await layer(f.art, 101, 270, 878, 560));
    main +=
      fit("INGREDIENTS", 888, 30, c.accent) + fit(f.line, 983, 48, dark, 848);
  } else if (name) {
    main +=
      fit(f.hook, 100, 74, ivory) +
      rect(100, 194, 880, 858, ivory, 5) +
      (await layer(f.art, 117, 211, 846, 715));
    main += fit(f.example, 987, 70, dark) + fit(f.line, 1105, 35, gold);
  } else {
    main += fit(f.hook, 105, 66, dark) + fit(f.line, 246, 36, c.accent);
    main += await layer(f.art, 0, 307, 1080, 790);
  }
  const bottom = night ? ivory : dark;
  main += fit(
    deadline(c) || c.brand + "  /  " + c.occasion,
    frame ? 1140 : 1174,
    34,
    bottom,
    850,
    1,
  );
  main +=
    rect(137, frame ? 1190 : 1210, 806, 92, night ? gold : dark, 46) +
    fit(
      "See your free poster  →",
      frame ? 1236 : 1254,
      44,
      night ? dark : ivory,
      765,
      1,
    );
  const vertical = portrait && ["scene", "label", "name"].includes(f.key);
  const scale = vertical ? 0.89 : 1;
  const top = inset + (1350 - 1350 * scale) / 2;
  const bg =
    portrait && !vertical
      ? (await layer(f.art, 0, 0, 1080, h)) + rect(0, 0, 1080, h, "#14132bd9")
      : rect(0, 0, 1080, h, dark);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${h}"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#100e20" stop-opacity=".97"/><stop offset="1" stop-color="#100e20" stop-opacity="0"/></linearGradient></defs>${bg}<g transform="translate(${540 * (1 - scale)},${top}) scale(${scale})">${main}</g></svg>`;
  return sharp(Buffer.from(svg)).png({ palette: true, quality: 94 }).toBuffer();
}
for (const [slug, c] of Object.entries(campaigns)) {
  const when = deadline(c);
  for (const spec of formats) {
    const f = { ...spec, ...c.creative?.[spec.key] };
    for (const k of ["hook", "line", "primary", "headline"])
      f[k] = f[k].replaceAll("{occasion}", c.occasion);
    for (const h of [1350, 1920]) {
      const id = [slug, f.key, h].join("_");
      const url = new URL(process.env.SITE_URL || "http://127.0.0.1:4317");
      url.search = new URLSearchParams({
        c: slug,
        for: f.role,
        utm_content: id,
        utm_source: "meta",
        utm_medium: "paid_social",
        utm_campaign: slug,
      });
      url.hash = "make";
      const asset = id + ".png";
      writeFileSync(dir + "/" + asset, await compose(c, f, h));
      const primary = [
        f.primary,
        when,
        "See your poster free before you decide.",
      ]
        .filter(Boolean)
        .join(" ");
      rows.push({
        status: "CONCEPT ONLY",
        campaign: slug,
        role: f.role,
        format: f.key,
        width,
        height: h,
        asset,
        overlay: f.hook,
        subhead: f.line,
        primary,
        shortPrimary: f.headline + ". Preview the poster free.",
        headline: f.headline,
        description: "Free poster · No card needed",
        cta: "Learn more",
        destination: url.href,
        expires: when ? c.deadline : "",
        art: f.art,
        second: f.second || "",
        example: f.example || "",
        intent: f.intent,
        brief: f.brief,
      });
    }
  }
}
const csv = (row) =>
  row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(",");
writeFileSync(
  dir + "/manifest.csv",
  [csv(Object.keys(rows[0])), ...rows.map((r) => csv(Object.values(r)))].join(
    "\n",
  ) + "\n",
);
writeFileSync(dir + "/manifest.json", JSON.stringify(rows, null, 2) + "\n");
const cards = rows
  .filter((r) => r.height === 1350)
  .map(
    (r) => `<article data-c="${r.campaign}" data-k="${r.format}">
 <div class="visual"><a href="${r.asset}"><img loading="lazy" alt="${esc(r.overlay)}" src="${r.asset}"></a></div>
 <div class="info"><small>${r.campaign} / ${r.role} / ${r.format}</small><h2>${esc(r.headline)}</h2><p>${esc(r.primary)}</p>
 <details><summary>Copy variants and art direction</summary><p>${esc(r.shortPrimary)}</p><b>${esc(r.description)} · ${r.cta}</b><p>${esc(r.intent)}</p><p>${esc(r.brief)}</p></details>
 <a href="${esc(r.destination)}">Open local quiz ↗</a> · <a href="${r.asset}" class="download" download>Download PNG</a></div></article>`,
  )
  .join("");
writeFileSync(
  dir + "/index.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Film creative studio</title>
<style>*{box-sizing:border-box}body{background:#f6f3ee;color:#231f33;font:16px/1.5 system-ui;margin:4vw auto;width:min(92%,1320px)}h1,h2{font:normal 52px/1 Georgia;margin:12px 0}h2{font-size:28px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:24px}select{font:inherit;background:white;border:1px solid #d8d0c6;border-radius:12px;padding:10px;margin:6px 4px 16px 0}article{border-radius:16px;overflow:hidden;background:white}img{width:100%;display:block}.info{padding:20px}small{color:#92351a;text-transform:uppercase;letter-spacing:.1em;font-size:12px}summary{cursor:pointer}details{margin-bottom:20px}a{color:#9c3b2f}</style>
<small>Creative studies · ${rows.length} drafts</small><h1>From hook to poster</h1><p>Fictional scenes for concept testing. Match the artwork to the product before launch. The local renderer makes captioned cards.</p>
<a href="manifest.csv">Copy sheet</a> · <a href="manifest.json">JSON</a> · <a href="../index.html">Illustrated variants</a>
<div><select id="campaign" aria-label="Campaign"><option value="">All occasions</option>${Object.keys(
    campaigns,
  )
    .map((k) => "<option>" + k + "</option>")
    .join("")}</select>
<select id="format" aria-label="Concept"><option value="">All formats</option>${formats.map((f) => "<option>" + f.key + "</option>").join("")}</select>
<select id="ratio" aria-label="Placement"><option value="1350">4:5 feed</option><option value="1920">9:16 stories</option></select></div><main>${cards}</main>
<script>
const sync=()=>{const c=document.querySelector('#campaign').value,k=document.querySelector('#format').value,h=document.querySelector('#ratio').value
for(const a of document.querySelectorAll('article')){
a.hidden=!!((c&&a.dataset.c!==c)||(k&&a.dataset.k!==k))
const file=[a.dataset.c,a.dataset.k,h].join('_')+'.png'
a.querySelector('img').src=file
a.querySelector('.visual a').href=a.querySelector('.download').href=file
const link=a.querySelector('.info a');link.href=link.href.replace(/_(1350|1920)(?=#)/,'_'+h)
}}
document.onchange=sync
</script></html>`,
);
console.log(rows.length, "additional format drafts");
