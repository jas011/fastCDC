import fs from "fs";
import crypto from "crypto";
import { config } from "./config.js";
import { CreateManifest } from "./CreateManifest.js";

function hashChunk(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}
function storeChunk(chunkBuffer) {
  const hash = hashChunk(chunkBuffer)

  const path = `./chunks/${hash}`;
  if (!fs.existsSync(path)) {
    fs.writeFileSync(path, chunkBuffer);
  }

  return hash;
}


/**
 * -------- FastCDC CONFIG --------
 */
const MIN_SIZE = config.mask.min;      // 2 KB
const AVG_SIZE = config.mask.avg;      // 8 KB
const MAX_SIZE = config.mask.max;     // 16 KB

// avg size must be power of two
const MASK = AVG_SIZE - 1;

const GEAR = config.GEAR;


/**
 * -------- GEAR TABLE --------
 * Fixed random values (do NOT regenerate each run)
 */
// const GEAR = new Uint32Array(256);
// for (let i = 0; i < 256; i++) {
//   GEAR[i] = Math.floor(Math.random() * 2 ** 32);
// }

/**
 * -------- FASTCDC FUNCTION --------
 */
function fastCDC(buffer) {
  const chunks = [];

  let fp = 0;           // rolling fingerprint
  let start = 0;        // chunk start offset
  let size = 0;

  for (let i = 0; i < buffer.length; i++) {
    fp = ((fp << 1) + GEAR[buffer[i]]) >>> 0;
    size++;

    const cut =
      (size >= MIN_SIZE && (fp & MASK) === 0) ||
      size >= MAX_SIZE;

    if (cut) {
      let chunkBytes = buffer.slice(start, i + 1)
      let h = storeChunk(chunkBytes)

      chunks.push({
        hash: h,
        start,
        end: i + 1,
        size
      });

      start = i + 1;
      size = 0;
      fp = 0;
    }
  }

  // tail
  if (start < buffer.length) {
    let chunkBytes = buffer.slice(start, buffer.length)
    let h = storeChunk(chunkBytes)
    chunks.push({
      hash: h,
      start,
      end: buffer.length,
      size: buffer.length - start
    });
  }

  return chunks;
}

/**
 * -------- RUN --------
 */
const file = fs.readFileSync("./pdf.pdf");
const chunks = fastCDC(file);


// save manifest (VERY IMPORTANT)

CreateManifest({
  version: 3,
  file_size: file.length,
  mime: "application/pdf"
}, chunks);

// STEP 2: reconstruct
// const savedManifest = JSON.parse(
//   fs.readFileSync("./output/manifest.fcdc", "utf-8")
// );

// console.log(savedManifest)
// reconstructFile(savedManifest.chunks, "./output/output.pdf");

console.log(`Total chunks: ${chunks.length}`);
console.log("First chunk:", chunks[0]);
console.log("First 5 chunks:");
chunks.slice(0, 5).forEach((c, i) => {

  console.log(`#${i} offset=${c.start} size=${c.size}`);
});

function reconstructFile(manifest, outputPath) {
  const writeStream = fs.createWriteStream(outputPath);

  for (const { hash } of manifest) {
    console.log(hash)
    const chunkPath = `./chunks/${hash}`;
    const chunkBuffer = fs.readFileSync(chunkPath);
    writeStream.write(chunkBuffer);
  }

  writeStream.end();
}