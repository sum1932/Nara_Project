import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function readEmvValue(name: string) {
  const candidates = [
    resolve(process.cwd(), ".emv"),
    resolve(process.cwd(), "..", ".emv"),
  ];

  for (const file of candidates) {
    if (!existsSync(file)) {
      continue;
    }

    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }

      const [key, ...rest] = trimmed.split("=");
      if (key === name) {
        return rest.join("=").trim();
      }
    }
  }

  return "";
}

export function getNaraApiKey() {
  return process.env.NARA_API_KEY || readEmvValue("NARA_API_KEY");
}
