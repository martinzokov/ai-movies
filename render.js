import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import PDF from "pdfkit";
import { frame } from "./art.js";
const exec = promisify(execFile);
function score(seconds) {
  const hz = 22050,
    b = Buffer.alloc(seconds * hz * 2);
  const tune = [64, 67, 72, 71, 69, 67, 62, 60, 65, 69, 72, 76, 74, 71, 67, 62];
  for (let j = 0; j < b.length / 2; j++) {
    const t = j / hz;
    let v = 0;
    for (const [beat, notes, vol] of [
      [0.75, tune, 0.14],
      [3, [48, 45, 41, 43], 0.1],
      [1.5, [55, 60, 52, 60, 48, 57, 50, 59], 0.08],
    ]) {
      const dt = t % beat;
      const f =
        440 * 2 ** ((notes[Math.floor(t / beat) % notes.length] - 69) / 12);
      v +=
        vol *
        Math.sin(2 * Math.PI * f * dt) *
        Math.min(1, dt * 100, (beat - dt) * 25) *
        Math.exp(-dt * 2);
    }
    b.writeInt16LE(
      Math.round(v * 32000 * Math.min(1, (seconds - t) / 2)),
      2 * j,
    );
  }
  return b;
}
async function book(images) {
  const doc = new PDF({ size: [600, 375], margin: 0, autoFirstPage: false }),
    chunks = [];
  const result = new Promise((resolve, reject) =>
    doc
      .on("data", (b) => chunks.push(b))
      .on("end", () => resolve(Buffer.concat(chunks)))
      .on("error", reject),
  );
  for (const image of images) doc.addPage().image(image, 0, 0, { width: 600 });
  doc.end();
  return result;
}
export async function render(order, dir) {
  await mkdir(dir, { recursive: true });
  const seconds = order.config.tiers[order.tier][1];
  const captions = [
    order.names.join(" & "),
    ...order.script.split("\n"),
    ...(order.letter?.match(/.{1,105}(?:\s|$)|.{1,105}/gu) || []),
  ];
  const images = [];
  for (const [i, caption] of captions.entries()) {
    const image = await frame(order, caption, i, !i);
    images.push(image);
    await writeFile(join(dir, i + ".png"), image);
  }
  if (order.extras.includes("book"))
    await writeFile(join(dir, "book.pdf"), await book(images));
  await writeFile(join(dir, "score.raw"), score(seconds));
  const run = (args) =>
    exec("ffmpeg", ["-loglevel", "error", "-y", ...args], {
      cwd: dir,
      timeout: 180000,
    });
  const audio = ["-f", "s16le", "-ar", "22050", "-ac", "1", "-i", "score.raw"];
  if (order.extras.includes("music")) await run([...audio, "music.mp3"]);
  const frames = Math.ceil((seconds * 24) / images.length);
  await run([
    "-framerate",
    "1",
    "-i",
    "%d.png",
    ...audio,
    "-vf",
    `zoompan=z='1+0.045*mod(on,${frames})/${frames}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=${frames}:s=960x600:fps=24,format=yuv420p`,
    "-t",
    String(seconds),
    "-preset",
    "veryfast",
    "-c:v",
    "libx264",
    "-c:a",
    "aac",
    "-movflags",
    "+faststart",
    "movie.mp4",
  ]);
  await Promise.all(
    ["score.raw", ...images.map((_, j) => j + ".png")].map((n) =>
      rm(join(dir, n)),
    ),
  );
}
