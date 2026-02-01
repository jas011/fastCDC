import fs from "fs";
const diffSet = (oldSet, newSet) => {
    const old = new Set(oldSet);
    for (const item of newSet) {
        old.delete(item);
    }
    return [Array.from(oldSet).length, Array.from(old).length];
}

const one = JSON.parse(
    fs.readFileSync("./chunks/manifest.fcdc", "utf-8")
);
const two = JSON.parse(
    fs.readFileSync("./chunks1/manifest.fcdc", "utf-8")
);

const diff = diffSet(
    new Set(one.chunks.map(c => c.hash)),
    new Set(two.chunks.map(c => c.hash))
);
console.log("chunks:", diff);