import fs from "fs"
import path from "path"
import { config } from "./config.js";

const outPath = path.basename("./chunks");

export function CreateManifest(fileMeta, chunkMeta) {
    const manifestPath = `${outPath}/manifest.fcdc`;

    fs.writeFileSync(manifestPath, '');


    const manifest = {
        version: fileMeta.version,
        file_size: fileMeta.file_size,
        mime: fileMeta.mime,
        chunk_size_policy: {
            ...config.mask
        },
        chunks: chunkMeta.map((chunk) => ({
            hash: chunk.hash,
            size: chunk.size
        }))
    }

    console.log('Writing manifest to file...');
    fs.writeFileSync(
        manifestPath,
        JSON.stringify(manifest, null, 2)
    );

}
