// Validate the four npm artifacts without publishing or using registry credentials.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const packageNames = ["tokens", "core", "theme", "react"];

function targets(value) {
  return typeof value === "string" ? [value] : Object.values(value ?? {}).flatMap(targets);
}

const temp = mkdtempSync(join(tmpdir(), "sorbet-pack-"));
try {
  for (const name of packageNames) {
    const existing = new Set(readdirSync(temp));
    execFileSync("pnpm", ["pack", "--pack-destination", temp], {
      cwd: join(root, "packages", name),
      stdio: ["ignore", "inherit", "inherit"],
      env: { ...process.env, npm_config_ignore_scripts: "true" },
    });
    const archives = readdirSync(temp).filter((entry) => !existing.has(entry));
    assert.equal(archives.length, 1, `expected one archive for ${name}`);
    const archive = join(temp, archives[0]);
    const contents = new Set(execFileSync("tar", ["-tzf", archive], { encoding: "utf8" }).trim().split(/\r?\n/));
    const manifest = JSON.parse(execFileSync("tar", ["-xOf", archive, "package/package.json"], { encoding: "utf8" }));

    assert.equal(manifest.name, `@sorbet-ui/${name}`);
    assert.equal(manifest.publishConfig?.access, "public", `${name} must declare public package access`);
    assert.notEqual(manifest.private, true, `${name} must not be marked private`);
    assert.ok(manifest.exports?.["."], `${name} has no root export`);

    for (const target of [manifest.main, manifest.module, manifest.types, ...targets(manifest.exports)].filter(Boolean)) {
      assert.ok(contents.has(`package/${target.replace(/^\.\//, "")}`), `${name} archive missing ${target}`);
    }
    for (const field of ["dependencies", "peerDependencies", "optionalDependencies", "devDependencies"]) {
      for (const [dep, range] of Object.entries(manifest[field] ?? {})) {
        assert.ok(!range.startsWith("workspace:"), `${name} contains unresolved workspace dependency ${dep}`);
      }
    }
    console.log(`Checked ${manifest.name}@${manifest.version} npm artifact`);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
