import { readFileSync, readdirSync } from "node:fs";
export function catalog() {
  const entries = readdirSync(new URL(".", import.meta.url)).filter((n) =>
    /^[a-z][a-z0-9-]*\.json$/.test(n),
  );
  return Object.fromEntries(
    entries.map((n) => {
      const c = JSON.parse(readFileSync(new URL(n, import.meta.url)));
      if (
        (c.reminderHours !== undefined &&
          (!Array.isArray(c.reminderHours) ||
            c.reminderHours.length > 3 ||
            !c.reminderHours.every(
              (h, j, a) => Number.isFinite(h) && h > 0 && (!j || h > a[j - 1]),
            ))) ||
        !c.title ||
        !c.ending ||
        !c.occasion ||
        !c.brand ||
        !c.prompt ||
        !c.intro ||
        c.sample?.length !== 3 ||
        c.sky?.length !== 3 ||
        ![...c.sky, c.accent].every((x) => /^#[0-9a-f]{6}$/i.test(x)) ||
        !["partner", "child", "friend"].every((k) => c.angles?.[k]) ||
        !["GBP", "USD", "EUR"].includes(c.currency) ||
        !c.tiers?.length ||
        !c.tiers.every(
          ([t, d]) => t && Number.isInteger(d) && d >= 15 && d <= 300,
        ) ||
        ![
          c.book,
          c.music,
          c.letter,
          c.bundle,
          c.extraCast,
          ...c.tiers.map((t) => t[2]),
        ].every((v) => Number.isSafeInteger(v) && v > 0) ||
        c.bundle >= c.book + Math.min(c.music, c.letter) ||
        !!c.deadline !== !!c.delivery ||
        (c.deadline &&
          (!Number.isFinite(Date.parse(c.deadline)) ||
            !c.deadline.match(/(Z|[+-]\d\d:\d\d)$/)))
      )
        throw Error("Invalid campaign " + n);
      new Intl.NumberFormat(c.locale, {
        style: "currency",
        currency: c.currency,
      });
      return [n.slice(0, -5), c];
    }),
  );
}
