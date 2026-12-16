// node scripts/print.mjs input.jpg public/prints/name.webp [vertical crop 0–1]
// Requires ImageMagick. The original photograph stays outside the site.
import { execFileSync } from "node:child_process";

const [, , input, output, position = '0.5'] = process.argv;
const width = 672, height = 228;
const data = execFileSync("convert", [input, "-auto-orient", "-resize", String(width), "-unsharp", "0x3+0.8+0.01", "-colorspace", "Gray", "-depth", "8", "gray:-"]);
const start = Math.round((data.length / width - height) * Number(position)) * width;
const crop = data.subarray(start, start + width * height);
const levels = crop.toSorted();
const low = levels[Math.floor(levels.length * 0.045)];
const high = levels[Math.floor(levels.length * 0.97)];

// Expand a Bayer matrix to 8×8, then compare each pixel with its local threshold.
let bayer = [[0]];
for (let size = 1; size < 8; size *= 2) {
	const quad = [[0, 2], [3, 1]];
	bayer = Array.from({ length: size * 2 }, (_, y) =>
		Array.from({ length: size * 2 }, (_, x) =>
			bayer[y % size][x % size] * 4 + quad[+(y >= size)][+(x >= size)]));
}
const pixels = Buffer.alloc(width * height * 3);
crop.forEach((value, i) => {
	const level = (value - low) / Math.max(1, high - low);
	const threshold = (bayer[Math.floor(i / width) % 8][i % 8] + 0.5) / 64;
	pixels.set(level > threshold ? [160, 222, 208] : [16, 24, 30], i * 3);
});
execFileSync("convert", ["-size", width + "x" + height, "-depth", "8", "rgb:-",
	"-sample", "200%", "-define", "webp:lossless=true", output], { input: pixels });
