/**
 * Writes the worker-role secrets to a JSON file for `cf deploy --secrets-file` or
 * `cf previews deploy --secrets-file`, driven entirely by env.manifest.ts.
 *
 * Usage:
 *   tsx deployment/writeSecretsFile.ts <path>
 *
 * Reads each worker secret's value from process.env under its own name (the workflow step
 * populates these with explicit `NAME: ${{ secrets.NAME }}` entries).
 */

import { writeFileSync } from "node:fs";
import { workerSecretSpecs } from "./env.manifest";

const ownerOnlyMode = 0o600;

function buildPayload(): Record<string, string> {
  const payload: Record<string, string> = {};
  for (const spec of workerSecretSpecs()) {
    const value = process.env[spec.name];
    if (value === undefined || value === "") {
      throw new Error(`Cannot write worker secret "${spec.name}": missing from process env.`);
    }
    const targetKey = spec.workerAlias ?? spec.name;
    payload[targetKey] = value;
  }
  return payload;
}

function main() {
  const [path] = process.argv.slice(2);

  if (!path) {
    console.error("::error::writeSecretsFile: expected an output path.");
    process.exit(1);
  }

  writeFileSync(path, JSON.stringify(buildPayload()), { mode: ownerOnlyMode });
}

main();
