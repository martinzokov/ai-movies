import { readFileSync, writeFileSync } from "node:fs";
import { catalog } from "../campaigns/index.js";
import { scene } from "../art.js";
const read = (file) => readFileSync(file, "utf8");
const all = catalog();
const data = Object.fromEntries(
  Object.entries(all).map(([slug, c]) => [
    slug,
    {
      art: [0, 1, 2, 3].map(
        (i) =>
          "data:image/svg+xml;base64," +
          Buffer.from(scene(c, i)).toString("base64"),
      ),
      video:
        "data:video/mp4;base64," +
        readFileSync("public/samples/" + slug + ".mp4").toString("base64"),
    },
  ]),
);
function standalone() {
  let draft;
  const localStorage = { getItem: () => null, setItem: () => {} };
  const api = async (path, b) => {
    if (path === "/config") return { campaigns: all, mode: "demo" };
    if (path === "/preview") {
      draft = {
        ...b,
        config: c,
        mode: "demo",
        state: "preview",
        id: "sample",
        script: storyScript(b),
        photos: b.photos.length ? b.photos : [picture(b)],
        mail: [
          {
            subject: "Your poster is ready",
            body: "Preview this order in this tab.",
          },
        ],
      };
      return { owner: "sample" };
    }
    if (!draft)
      throw Error(
        "This offline preview lasts for one visit. Click the brand to restart.",
      );
    if (path.endsWith("/selection")) draft.selection = b;
    if (path.endsWith("/checkout")) {
      if (b.result !== "success")
        return {
          message:
            "Payment " +
            (b.result === "cancel" ? "cancelled" : "declined") +
            ". Try again.",
        };
      Object.assign(draft, b, price(c, draft, b.tier, b.extras), {
        paidAt: Date.now(),
        state: "review",
      });
      draft.mail.unshift({
        subject: "Simulated payment",
        body: "Check the script before approval.",
      });
    }
    if (path.endsWith("/edit") || path.endsWith("/approve")) {
      if (
        !b.script.trim() ||
        b.script.split("\n").length < 2 ||
        b.script.split("\n").length > 10 ||
        b.script.split("\n").some((l) => !l.trim() || l.length > 120)
      )
        throw Error("Check scene lengths");
      Object.assign(draft, b);
      if (path.endsWith("/approve")) {
        if (draft.extras.includes("letter") && !draft.letter?.trim())
          throw Error("Add a letter first");
        draft.state = "ready";
        draft.mail.unshift({
          subject: "Delivery example",
          body: "This standalone file plays the sample only. Run the app to render your version.",
        });
      }
    }
    if (path.endsWith("/unsubscribe")) draft.reminders = false;
    if (path.endsWith("/refund")) draft.state = "refunded";
    return { ...draft };
  };
  function offlinePoster(o) {
    const content =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750"><image width="1200" height="750" href="' +
      asset(0) +
      '"/><rect y="520" width="1200" height="230" fill="#14182b"/>' +
      o.photos
        .map(
          (p, j) =>
            '<image preserveAspectRatio="xMidYMid slice" x="' +
            (600 - o.photos.length * 100 + 200 * j) +
            '" y="300" width="185" height="185" href="' +
            p +
            '"/>',
        )
        .join("") +
      o.names
        .map(
          (n, j) =>
            '<text x="600" y="' +
            (580 + j * 44) +
            '" fill="white" text-anchor="middle" font-size="38">' +
            e(n) +
            "</text>",
        )
        .join("") +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(content);
  }
}
const illustrations = Object.fromEntries(
  ["bear", "cake", "ticket", "reaction", "reveal"].map((k) => [
    k,
    "data:image/jpeg;base64," +
      readFileSync("creative/art/" + k + ".jpg").toString("base64"),
  ]),
);
const model = read("public/model.js").replaceAll("export ", "");
const adapter = standalone
  .toString()
  .split("{")
  .slice(1)
  .join("{")
  .slice(0, -1);
const app = read("public/app.js")
  .replace(/^[\s\S]*?from ".\/model.js";/, "")
  .replace(/const api = async[\s\S]*?\n};/, () => adapter)
  .replaceAll('"/?c="', '"?c="')
  .replace(/const asset = .*?;/, "const asset = i=>data[slug].art[i];")
  .replace(
    /const artFor\s*=[\s\S]*?;/,
    () =>
      "const artFor=role=>(" +
      JSON.stringify(illustrations) +
      ")[roleImages[role]||'reveal'];",
  )
  .replace("`/samples/${slug}.mp4`", "data[slug].video")
  .replace("/samples/${slug}.mp4", "${data[slug].video}")
  .replace("/media/${owner}/poster.png", "${offlinePoster(o)}")
  .replace("${base}poster.png", "${offlinePoster(o)}")
  .replace(
    /case "ready":[\s\S]*?break;/,
    () =>
      'case "ready":html=\x60<h2>Delivery preview</h2><p>This is the sample film. Start the full app to render your story, download extras and create a gift link.</p><video controls src="${data[slug].video}"></video>\x60;break;',
  )
  .replace(
    "Files stay in the local studio until its data is removed.",
    "This standalone demo keeps data in memory until reload.",
  );
if (
  app.includes("await fetch(") ||
  !app.includes("function offlinePoster") ||
  !app.includes("Delivery preview")
)
  throw Error("Update standalone adapter for new UI");
const script =
  "(async()=>{const all=" +
  JSON.stringify(all) +
  ",data=" +
  JSON.stringify(data) +
  ";\n" +
  model +
  "\n" +
  app +
  "\n})()";
new Function(script);
writeFileSync(
  "Preview.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Film studio preview</title><style>' +
    read("public/style.css") +
    '</style><body><div style="text-align:center;background:#211e38;color:white;padding:7px;font-size:13px">Offline walkthrough · Test data only · Sample playback · Resets on reload</div><div id="app"></div><div id="notice" role="alert"></div><script>' +
    script.replaceAll("</script", "<\\/script") +
    "</script></body></html>",
);
