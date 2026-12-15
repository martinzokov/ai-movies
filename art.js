import { avatar } from "./public/model.js";
import sharp from "sharp";
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
export function scene(c, i = 0, role) {
  const [a, b, d] = c.sky;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset=".75" stop-color="${d}"/><stop offset="1" stop-color="#fff0b1"/></linearGradient>
<linearGradient id="water" x2="0" y2="1"><stop stop-color="#ffc686"/><stop offset="1" stop-color="${b}"/></linearGradient>
<g id="pine"><path d="M0 0l-11 36 5 -3 -13 28 8 -4 -14 26h50L11 57l8 4 -13 -28 5 3Z"/></g>
<g id="balloon"><path d="M-40 130l18 53h44l18 -53M-22 130l9 53h26l9 -53" fill="none" stroke="#452441" stroke-width="4"/>
<path fill="#6b293c" d="M-26 175h52l-5 30h-42Z"/><path fill="#ffd57a" d="M-27 173h54v6h-54Z"/>
<path fill="#e95036" d="M-35 143C-219 -37 -106 -126 0 -126S219 -37 35 143Z"/>
<path fill="#ffd588" d="M-32 143C-165 -39 -68 -126 0 -126S165 -39 32 143Z"/>
<path fill="#dc452e" d="M-23 143C-100 -50 -49 -126 0 -126S100 -50 23 143Z"/>
<path fill="#ffe3a8" d="M-8 143Q-30 -125 0 -126Q30 -125 8 143Z"/>
<path fill="#70213a" opacity=".33" d="M-35 143Q-126 53 -120 -28Q-86 73 96 65L35 143Z"/>
<path fill="#913242" d="M-40 135h80l-5 12h-70Z"/></g></defs>
<path fill="url(#sky)" d="M0 0h1200v750H0z"/>
${repeat(110, (j) => `<circle cx="${(j * 277) % 1200}" cy="${(j * j * 37) % 338}" r="${(j % 4) * 0.62 + 0.6}" fill="#fff3cc" opacity=".${(j % 6) + 4}"/>`)}
<g fill="#fff2bf"><circle cx="355" cy="312" r="104"/><circle cx="355" cy="312" r="129" opacity=".13"/>
<path d="M128 160l6 20 20 6 -20 6 -6 20 -6 -20 -20 -6 20 -6ZM560 92l4 16 16 4 -16 4 -4 16 -4 -16 -16 -4 16 -4Z"/></g>
<path fill="#ffe3b4" opacity=".55" d="M0 335q70 -14 104 0q70 -60 143 -2l260 12H0ZM610 364l270 -12q64 -40 94 -16q112 -57 226 -25v53Z"/>
<path fill="${b}" d="M0 345L134 390 190 367 273 419 400 380 496 440 630 326 760 420 921 387 1067 299 1200 350V640H0Z"/>
<path fill="#ffd2ae" d="M630 326l-134 114 95 -51 15 8 15 -32 46 23ZM1067 299l-146 88 103 -37 17 8Z"/>
<path fill="${a}" opacity=".64" d="M0 353Q201 405 373 470L569 506Q788 415 940 424L1200 346V580H0Z"/>
<path fill="url(#water)" d="M0 519h1200v235H0Z"/>
${repeat(52, (j) => `<rect x="${340 + Math.sin(j * 9) * j * 3}" y="${520 + j * 4}" width="${14 + j * 0.86}" height="2" fill="#ffdf97"/>`)}
<path fill="${a}" d="M0 432Q292 459 542 552H0ZM1200 425L572 570H1200Z"/>
<g fill="#121b35"><path d="M0 512L500 750H0ZM1200 495L562 750H1200Z"/>
${repeat(48, (j) => `<use href="#pine" transform="translate(${j < 24 ? j * 15 : 1200 - (j - 24) * 17} ${335 + (j % 24) * 14 - ((j * 31) % 47)}) scale(${3.8 - (j % 24) * 0.115})"/>`)}</g>
<use href="#balloon" transform="translate(${772 + Math.sin(i) * 135} ${212 + Math.cos(i) * 25}) scale(${1 - (i % 3) * 0.14})"/>
<use href="#balloon" transform="translate(1001 239) scale(${role === "partner" ? 0.76 : role === "friend" ? 0.49 : 0.34})"/>
<use href="#balloon" transform="translate(174 292) scale(.21)"/>
${
  role === "child"
    ? `<g transform="translate(350 320)" fill="#9e5130">
<circle cx="-58" cy="-55" r="28"/><circle cx="58" cy="-55" r="28"/><ellipse rx="81" ry="73" fill="#c37b43"/>
<g fill="#331e31"><circle cx="-28" cy="-10" r="7"/><circle cx="28" cy="-10" r="7"/>
<ellipse cy="24" rx="36" ry="28" fill="#ffdda3"/><ellipse cy="13" rx="13" ry="9"/>
<path d="M-14 30Q0 42 14 30" fill="none" stroke="#331e31" stroke-width="4"/></g></g>`
    : ""
}
</svg>`;
}
export function lines(text, n) {
  let rows = [""];
  for (const word of text.trim().split(/\s+/)) {
    if ((rows.at(-1) + " " + word).trim().length > n && rows.at(-1))
      rows.push("");
    let rest = Array.from(word);
    while (rest.length > n) {
      rows[rows.length - 1] = rest.splice(0, n).join("");
      rows.push("");
    }
    rows[rows.length - 1] = (rows.at(-1) + " " + rest.join("")).trim();
  }
  return rows;
}
export function label(rows, y, size, x = 600, color = "white") {
  return rows
    .map(
      (r, j) =>
        `<text text-anchor="middle" font-family="sans-serif" font-weight="bold" x="${x}" y="${y + j * size * 1.24}" font-size="${size}" fill="${color}">${esc(r)}</text>`,
    )
    .join("");
}
export async function frame(order, caption, i = 0, poster = false) {
  const rows = lines(caption, poster ? 24 : 32);
  const size = Math.min(poster ? 46 : 34, Math.floor(185 / rows.length));
  const photos =
    order.details?.noPhoto && !order.photos?.length
      ? [Buffer.from(avatar(order.details)).toString("base64")]
      : order.photos || [];
  const layer = scene(order.config, i, order.role).replace(
    "</svg>",
    `<rect y="0" width="1200" height="750" fill="#0e122b" opacity="${poster ? 0.22 : 0.55}"/>
 <rect x="0" y="415" width="1200" height="335" fill="#10152e" opacity=".74"/>
 ${label(rows, 566 - (rows.length - 1) * size * 0.62, size)}
 ${label([(order.details?.occasion || order.config.occasion).toUpperCase() + "    /    " + (poster ? order.config.brand : "CHAPTER " + i)], 706, 19, 600, "#ffda92")}</svg>`,
  );
  return sharp(Buffer.from(layer))
    .composite(
      photos.map((p, j) => ({
        input: Buffer.from(p, "base64"),
        left: 600 - photos.length * 97 + j * 194 + 7,
        top: 200,
      })),
    )
    .png()
    .toBuffer();
}
