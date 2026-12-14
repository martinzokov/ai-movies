export const roles = {
  partner: "My partner",
  child: "A child",
  friend: "A friend",
  family: "My family",
  other: "Someone special",
};
export const labels = {
  book: "Picture book · PDF",
  letter: "Closing letter · on screen",
  music: "Instrumental score · MP3",
};
export const options = (role) => [
  "book",
  role === "child" ? "music" : "letter",
];
export function price(c, order, tier, extras) {
  const list = options(order.role);
  if (
    !Number.isInteger(tier) ||
    !c.tiers[tier] ||
    !Array.isArray(extras) ||
    new Set(extras).size !== extras.length ||
    extras.some((x) => !list.includes(x))
  )
    throw Error("Invalid selection");
  const cast = Math.max(order.names.length - 2, 0) * c.extraCast;
  const add =
    extras.length === 2 ? c.bundle : extras.reduce((v, x) => v + c[x], 0);
  return { cast, add, total: c.tiers[tier][2] + cast + add };
}
export const money = (c, v) =>
  new Intl.NumberFormat(c.locale, {
    style: "currency",
    currency: c.currency,
  }).format(v / 100);
export function deadline(c) {
  return c.deadline && Date.parse(c.deadline) > Date.now()
    ? "Order by " +
        new Date(c.deadline).toLocaleString(c.locale, {
          timeZone: "UTC",
          timeZoneName: "short",
        }) +
        " for " +
        c.delivery
    : "";
}
export function questions(role, c) {
  return role === "child"
    ? [
        ["How old are they?", ["Under 4", "4 to 7", "8 to 12", "Teen"]],
        [
          "Where will we go?",
          ["The moon", "A forest of lanterns", "A floating castle"],
        ],
        ["Who comes along?", "Their favourite toy or imaginary sidekick"],
      ]
    : role === "partner"
      ? [
          [
            "How long have you been together?",
            ["Under a year", "1 to 5 years", "6 to 15 years", "Over 15 years"],
          ],
          [
            "Where did it start?",
            ["Through friends", "At work", "Online", "On holiday"],
          ],
          [
            "What was the first thing you noticed?",
            "A tiny detail you can still picture",
          ],
        ]
      : [
          ["What’s your connection?", "A sibling, a mentor, an old friend…"],
          [
            "A place you both remember?",
            ["At home", "At school", "On a trip", "At the park"],
          ],
          ["What makes them unforgettable?", "A habit or a saying"],
        ];
}
