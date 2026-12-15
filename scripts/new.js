import { writeFileSync } from "node:fs";
import { catalog } from "../campaigns/index.js";
const [slug, occasion, base = "birthday"] = process.argv.slice(2);
if (
  !/^[a-z][a-z0-9-]*$/.test(slug || "") ||
  !occasion ||
  !Object.hasOwn(catalog(), base)
)
  throw Error('npm run new -- slug "Occasion" [base]');
const c = {
  ...catalog()[base],
  occasion,
  title: occasion + ",",
  ending: "in motion.",
  intro: "Give someone a film made from the memories you share.",
  prompt: "Which moment belongs in this story?",
  creative: {},
  deadline: null,
  delivery: null,
  sample: [
    "Ari & Jo",
    "We missed the train. Then we found the best bakery in town.",
    "I would take that detour again.",
  ],
  angles: {
    partner: "A love story only you could tell.",
    child: "Give their favourite toy a part in the story.",
    friend: "That one inside joke belongs on screen.",
  },
};
writeFileSync(
  "campaigns/" + slug + ".json",
  JSON.stringify(c, null, 2) + "\n",
  { flag: "wx" },
);
console.log(
  "Edit campaigns/" +
    slug +
    ".json then run npm run build and restart. Open /?c=" +
    slug,
);
