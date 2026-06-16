import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function walk(dir) {
  const entries = [];
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") {
      continue;
    }

    const fullPath = join(dir, name);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      entries.push(...walk(fullPath));
    } else {
      entries.push(fullPath);
    }
  }
  return entries;
}

function seoulDateRange(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const value = (type) => parts.find((part) => part.type === type)?.value ?? "";
  const compact = `${value("year")}${value("month")}${value("day")}`;

  return {
    begin: `${compact}0000`,
    end: `${compact}2359`,
  };
}

const knownRange = seoulDateRange(new Date("2026-05-15T03:00:00Z"));
assert(knownRange.begin === "202605150000", "Seoul begin range failed");
assert(knownRange.end === "202605152359", "Seoul end range failed");

const sourceFiles = walk(root).filter(
  (file) => /\.(ts|tsx|js|mjs|json|md)$/.test(file) && !file.endsWith("verify-nara-utils.mjs"),
);
for (const file of sourceFiles) {
  const text = readFileSync(file, "utf8");
  assert(!text.includes("NEXT_PUBLIC_NARA_API_KEY"), `${file} exposes public API key name`);
}

const clientCode = readFileSync(join(root, "components", "BidExplorer.tsx"), "utf8");
assert(!clientCode.includes("serviceKey"), "Client component contains serviceKey");
assert(!clientCode.includes("NARA_API_KEY"), "Client component contains NARA_API_KEY");

const apiClient = readFileSync(join(root, "lib", "nara", "client.ts"), "utf8");
for (const operation of [
  "getBidPblancListInfoCnstwk",
  "getBidPblancListInfoServc",
  "getBidPblancListInfoThng",
  "getBidPblancListInfoFrgcpt",
  "getBidPblancListInfoEtc",
]) {
  assert(apiClient.includes(operation), `Missing operation: ${operation}`);
}

console.log("Nara utility checks passed.");
