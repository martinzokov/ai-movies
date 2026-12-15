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
// Stable IDs allow branch changes without matching on translated question text.
export function questions(role, c, s = {}) {
  const q = (key, title, choices = [], hint = "") => ({
    key,
    title,
    choices,
    hint,
  });
  const child = role === "child",
    partner = role === "partner";
  const stem = child
    ? [
        q("age", "Who’s going on this adventure?", [
          "Under 4",
          "4 to 7",
          "8 to 12",
          "Teen",
        ]),
        q("world", "Where should the adventure begin?", [
          "A castle above the clouds",
          "A forest of lanterns",
          "A space station",
          "A ship at sea",
        ]),
        q("interest", "What could they talk about for hours?", [
          "Animals",
          "Making things",
          "Space",
          "Music",
        ]),
        q(
          "favourite",
          "Which detail would make them shout “That’s me!”?",
          {
            __proto__: null,
            Animals: ["Dinosaurs", "Dogs", "Horses", "Cats"],
            "Making things": ["Paint", "Paper planes", "Building blocks"],
            Space: ["The moon", "Rocket ships", "Saturn"],
            Music: ["Dancing", "Singing", "Drums"],
          }[s.interest] || [],
        ),
        q("strength", "What makes you proud of them?", [
          "Courage",
          "Kindness",
          "Curiosity",
          "Imagination",
        ]),
        q(
          "moment",
          "When did you see that side of them?",
          s.strength === "Courage"
            ? ["Trying the deep end", "Facing the dark", "Starting school"]
            : [
                "Helping a friend",
                "Learning something hard",
                "Making someone smile",
              ],
        ),
        q("feeling", "What do you want them to carry away?", [
          "I am loved",
          "I am brave",
          "I can do hard things",
          "I belong",
        ]),
        q("companion", "Who gets to go with them?", [
          "A favourite toy",
          "A pet",
          "An imaginary friend",
          "A sibling",
        ]),
      ]
    : partner
      ? [
          q("years", "How long have you been a team?", [
            "Under a year",
            "1 to 5 years",
            "6 to 15 years",
            "Over 15 years",
          ]),
          q("meeting", "How did your paths cross?", [
            "Through friends",
            "Work",
            "Online",
            "On a trip",
          ]),
          q(
            "place",
            "Where exactly did it happen?",
            {
              __proto__: null,
              "Through friends": [
                "Dinner with friends",
                "A party",
                "A blind date",
              ],
              Work: ["By the coffee machine", "A team outing", "A meeting"],
              Online: ["A message", "A shared interest", "A dating app"],
              "On a trip": ["A train", "The beach", "A missed connection"],
            }[s.meeting] || [],
          ),
          q("spark", "When did you know?", [
            "Right away",
            "We were friends first",
            "It took a while",
          ]),
          q(
            "turn",
            "Which moment changed things?",
            s.spark === "Right away"
              ? ["A smile", "A look", "The first joke"]
              : ["A long walk", "A late conversation", "A helping hand"],
          ),
          q("laugh", "What still makes you laugh?", [
            "First date nerves",
            "A mix-up",
            "A funny habit",
            "Skip this one",
          ]),
          ...(s.laugh === "Skip this one"
            ? []
            : [
                q(
                  "joke",
                  s.laugh === "First date nerves"
                    ? "Who had the butterflies?"
                    : "What do you remember about it?",
                  s.laugh === "First date nerves"
                    ? ["Me", "My partner", "Both of us"]
                    : ["Wrong place", "Wrong day", "Perfect timing"],
                ),
              ]),
          q("ritual", "What feels most like the two of you?", [
            "Laughing together",
            "Quiet evenings",
            "Going places",
            "Cooking",
          ]),
          q(
            "together",
            "Give that scene a setting.",
            s.ritual === "Cooking"
              ? ["Sunday breakfast", "Midnight snacks", "Kitchen disasters"]
              : ["Game night", "A long drive", "Our sofa", "The park"],
          ),
          q("feeling", "What should the last scene say?", [
            "I love you",
            "I’m grateful for you",
            "We make a great team",
            "More adventures await",
          ]),
        ]
      : [
          q("connection", "What brings you together?", [
            "Growing up together",
            "A shared adventure",
            "An unlikely friendship",
          ]),
          q("place", "Which place should we revisit?", [
            "Home",
            "School",
            "A trip",
            "The park",
          ]),
          q("ritual", "What would they recognise instantly?", [
            "A favourite saying",
            "An inside joke",
            "A family ritual",
          ]),
          q("feeling", "What should they feel?", [
            "Loved",
            "Appreciated",
            "Proud",
            "Ready for more",
          ]),
        ];
  return [
    { key: "role" },
    q("occasion", "What are you celebrating?", [
      ...new Set([
        c.occasion,
        "Birthday",
        partner ? "Anniversary" : "A proud moment",
        "Just because",
      ]),
    ]),
    ...stem,
    { key: "photos" },
    { key: "name" },
    ...(s.noPhoto ? [{ key: "appearance" }] : []),
    ...(child
      ? [{ key: "sidekick" }]
      : [{ key: "cast" }, ...(s.pet ? [{ key: "animal" }] : [])]),
    q(
      "tone",
      "How should it feel?",
      child
        ? ["Playful", "Adventurous", "Calm and dreamy"]
        : ["Heartfelt", "Funny", "Adventurous"],
    ),
    { key: "memory" },
    ...(child ? [{ key: "music" }] : []),
    { key: "pronunciation" },
    { key: "characters" },
    ...(child ? [{ key: "book" }] : []),
    { key: "email" },
    { key: "duration" },
  ];
}
export const detailKeys = [
  "occasion",
  "age",
  "world",
  "interest",
  "favourite",
  "strength",
  "moment",
  "feeling",
  "companion",
  "years",
  "meeting",
  "place",
  "spark",
  "turn",
  "laugh",
  "joke",
  "ritual",
  "together",
  "connection",
  "tone",
  "sidekick",
  "pet",
  "animal",
  "pronunciation",
  "skin",
  "hair",
  "glasses",
];
export function chapters(o) {
  const d = o.details || {},
    [name, other] = o.names;
  const title = o.names.join(" & ");
  const child = o.role === "child",
    partner = o.role === "partner";
  const who = child
    ? name
    : partner
      ? [name, other].filter(Boolean).join(" & ")
      : title;
  const lines = child
    ? [
        [
          who + " and the secret door",
          "One night, " + name + " found a tiny door behind a pile of books.",
        ],
        [
          "A clue",
          "On the handle was a picture of " + (d.favourite || "a star") + ".",
        ],
        [
          "A familiar voice",
          (d.sidekick || "A friend") + " whispered, “Let’s look inside.”",
        ],
        ["The journey", d.world],
        ["The test", d.moment],
        [
          "A hidden power",
          name +
            " found the answer inside — " +
            (d.strength || "courage") +
            ".",
        ],
      ]
    : partner
      ? [
          [who, "Our story began somewhere ordinary. Then we met."],
          [
            "The first meeting",
            [d.meeting, d.place].filter(Boolean).join(" · "),
          ],
          ["When it changed", [d.spark, d.turn].filter(Boolean).join(" · ")],
          d.joke
            ? ["That laugh", [d.laugh, d.joke].join(" · ")]
            : ["Time together", d.years],
          [
            "A shared ritual",
            [d.ritual, d.together].filter(Boolean).join(" · "),
          ],
          [
            "Part of the family",
            [d.pet, d.animal].filter(Boolean).join(" · ") ||
              o.names.slice(2).join(" & ") ||
              d.years,
          ],
        ]
      : [
          [who, d.connection],
          ["The place", d.place],
          ["Our tradition", d.ritual],
          ["Why it matters", d.feeling],
        ];
  return [
    ...lines,
    ["One detail", o.memory],
    ["For you", d.feeling],
    ["The closing words", o.note],
  ].filter(([, t], i, arr) => t && arr.findIndex((a) => a[1] === t) === i);
}
export function storyScript(o) {
  return chapters(o)
    .map(([title, t]) =>
      title.length + t.length < 116 ? title + " — " + t : t,
    )
    .join("\n");
}
export function avatar(s) {
  const skin =
    ["#ffdfba", "#d29567", "#935c3c", "#573728"][Number(s.skin)] || "#d29567";
  const hair =
    ["#402436", "#854b30", "#f0be5a", "#cd6033", "#bfbcc8"][Number(s.hair)] ||
    "#402436";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180"><rect width="180" height="180" fill="#ffedca"/><circle cx="90" cy="193" r="65" fill="#385f75"/><circle cx="90" cy="85" r="64" fill="${hair}"/><circle cx="90" cy="94" r="55" fill="${skin}"/><path fill="${hair}" d="M32 89Q31 23 90 22T149 92L100 58Q86 80 32 89Z"/><g fill="#281c33"><circle cx="68" cy="96" r="5"/><circle cx="112" cy="96" r="5"/></g><g fill="none" stroke="#281c33" stroke-width="4"><path d="M77 121Q90 133 103 121"/>${s.glasses === "yes" ? '<circle cx="68" cy="96" r="17"/><circle cx="112" cy="96" r="17"/><path d="M85 96h10"/>' : ""}</g></svg>`;
}
