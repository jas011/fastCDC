import fs from "fs";


const savedManifest = JSON.parse(
    fs.readFileSync("./chunks1/manifest.fcdc", "utf-8")
);

console.log(savedManifest)

function reconstructFile(manifest, outputPath) {


    fs.writeFileSync(outputPath, '');
    const writeStream = fs.createWriteStream(outputPath);

    for (const { hash } of manifest) {
        const chunkPath = `./chunks1/${hash}`;
        const chunkBuffer = fs.readFileSync(chunkPath);
        writeStream.write(chunkBuffer);
    }

    writeStream.end();
}
reconstructFile(savedManifest.chunks, "./output/output.pdf");