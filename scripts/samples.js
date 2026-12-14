import { catalog } from "../campaigns/index.js";
import { render } from "../render.js";
import { mkdtemp, rm, copyFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
await mkdir("public/samples", { recursive: true });
for (const [slug, c] of Object.entries(catalog())) {
  const dir = await mkdtemp(join(tmpdir(), "lantern-sample-"));
  try {
    const [names, ...captions] = c.sample;
    await render(
      {
        config: { ...c, tiers: [["Demo", 12, 0]] },
        tier: 0,
        names: [names],
        script: captions.join("\n"),
        extras: [],
      },
      dir,
    );
    await copyFile(join(dir, "movie.mp4"), "public/samples/" + slug + ".mp4");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
