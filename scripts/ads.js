import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { catalog } from "../campaigns/index.js";
import { deadline } from "../public/model.js";
import { scene, lines, label } from "../art.js";
const url = new URL(process.env.SITE_URL || "http://127.0.0.1:4317");
const rows = [
  [
    "status",
    "campaign",
    "role",
    "asset",
    "hook",
    "body",
    "cta",
    "destination",
    "expires",
  ],
];
const fit = (str, n, y, size, color) => {
  const rows = lines(str, n);
  if (rows.length > 4) throw Error("Shorten ad headline: " + str);
  return label(rows, y - (rows.length - 1) * size * 0.62, size, 540, color);
};
for (const [slug, c] of Object.entries(catalog())) {
  const folder = "ads/" + slug;
  mkdirSync(folder, { recursive: true });
  for (const [j, [role, hook]] of Object.entries(c.angles).entries()) {
    for (const angle of ["detail", "offer"]) {
      const headline =
        angle === "detail"
          ? hook
          : c.occasion +
            " film starring " +
            (role === "partner"
              ? "you two."
              : role === "child"
                ? "your little hero."
                : "your friend.");
      const copy =
        role === "child"
          ? "Choose a world and a favourite companion. Make a film with your child at the centre."
          : "Give a memory its own title, illustrations and soundtrack. Check the script before we make your film.";
      for (const h of [1350, 1920]) {
        const id = [slug, role, angle, h].join("_");
        const dest = new URL(url);
        dest.search = new URLSearchParams({
          c: slug,
          for: role,
          utm_source: "meta",
          utm_medium: "paid_social",
          utm_campaign: slug,
          utm_content: id,
        });
        dest.hash = "make";
        const base = h / 2 - 330,
          when = deadline(c);
        const poster = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${h}">
 <rect width="1080" height="${h}" fill="${c.sky[0]}"/>
 ${label([c.brand.toUpperCase() + "   ✦   " + c.occasion.toUpperCase()], base - 248, 29, 540, "#ffd592")}
 ${fit(headline, 24, base - 116, 52, "#fff9eb")}
 ${scene(c, j + 1, role).replace('width="1200" height="750"', `x="0" y="${base}" width="1080" height="675"`)}
 <rect x="138" y="${base + 720}" width="804" height="108" rx="54" fill="#fff5dd"/>
 ${label(["See your free poster  →"], base + 790, 46, 540, c.sky[0])}
 ${fit(when || "No card needed · One-time purchase", 58, base + 894, 27, "#fff5dd")}</svg>`;
        await sharp(Buffer.from(poster))
          .png()
          .toFile(folder + "/" + id + ".png");
        rows.push([
          "DRAFT",
          slug,
          role,
          slug + "/" + id + ".png",
          headline,
          [copy, when, "Preview the poster free."].filter(Boolean).join(" "),
          "Learn more",
          dest.href,
          when ? c.deadline : "",
        ]);
      }
    }
  }
}
writeFileSync(
  "ads/creative.csv",
  rows
    .map((r) =>
      r.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(","),
    )
    .join("\n") + "\n",
);
console.log(rows.length - 1, "drafts. No ads published.");
import { esc } from "../art.js";
writeFileSync(
  "ads/index.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Creative library</title>
<style>body{background:#fffbf2;color:#25233d;font:16px/1.55 system-ui;margin:5vw}h1{font:48px Georgia}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:32px}img{width:100%;border-radius:10px}article{padding:16px;background:white;border:1px solid #e7dfd4;border-radius:16px}a{color:#982f25}small{display:block;margin:12px 0;text-transform:uppercase;letter-spacing:1px}nav{margin:20px 0}nav a{margin-right:22px}</style>
<h1>Creative library</h1><p><a href="formats/index.html">Open the new creative studio · 6 layouts in two sizes →</a></p><p>${rows.length - 1} drafts · Original illustrations · No ads running from this kit</p>
<nav><a href="creative.csv">Copy and links ↓</a>${Object.keys(catalog())
    .map((k) => '<a href="#' + k + '">' + esc(k) + "</a>")
    .join("")}</nav>
<main>${rows
    .slice(1)
    .filter((r) => r[3].endsWith("1350.png"))
    .map(
      (r, j) =>
        `<article ${j % 6 === 0 ? 'id="' + r[1] + '"' : ""}><a href="${r[3]}"><img src="${r[3]}" alt="${esc(r[4])}"></a><small>${esc(r[1] + " · " + r[2] + " · " + r[3].split("_").at(-2))}</small><p>${esc(r[5])}</p><a href="${r[3].replace("1350.png", "1920.png")}">9:16 version</a> &nbsp; <a href="${esc(r[7])}">Test destination →</a></article>`,
    )
    .join("")}</main></html>`,
);
