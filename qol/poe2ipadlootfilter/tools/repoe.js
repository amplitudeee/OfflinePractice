"use strict";
/*
 * Shared helpers for the generators that read the RePoE PoE2 export
 * (https://repoe-fork.github.io/poe2/). No npm packages: Node 18+.
 */
const fs = require("node:fs");
const path = require("node:path");

const SOURCE = "https://repoe-fork.github.io/poe2";

// Pass --from DIR to read *.min.json files from disk instead of downloading.
function fromDir() {
  const i = process.argv.indexOf("--from");
  return i > -1 ? process.argv[i + 1] : null;
}

async function load(name) {
  const dir = fromDir();
  if (dir) return JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
  const res = await fetch(`${SOURCE}/${name}`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return res.json();
}

async function gameVersion() {
  if (fromDir()) return "unknown";
  try {
    const html = await (await fetch(SOURCE)).text();
    return html.match(/PoE2 version ([\d.]+)/)?.[1] || "unknown";
  } catch {
    return "unknown";
  }
}

// "[Armour|Armour]" / "[Attack]" link markup → plain text
const plain = (text) => text.replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$2").replace(/\[([^\]]+)\]/g, "$1");

module.exports = { SOURCE, fromDir, load, gameVersion, plain };
