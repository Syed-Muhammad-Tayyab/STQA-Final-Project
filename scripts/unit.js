/* Runs the unit tests on one version: node scripts/unit.js project | with-bugs [--coverage] */
const { spawnSync } = require("child_process");

const [version = "project", ...extra] = process.argv.slice(2);
if (version === "with-bugs") {
  console.log("Testing the With Bugs version. Failures are expected here: each one is a planted bug.\n");
}
const run = spawnSync(process.execPath, [require.resolve("jest/bin/jest"), "--runInBand", ...extra], {
  stdio: "inherit",
  env: { ...process.env, APP_VERSION: version }
});
process.exit(run.status);
