/* Checks that the tests tell the two versions apart, then writes results/results.json and results/results.js.
   - Project must pass every test.
   - With Bugs must fail exactly the tests listed in bugs.json, no more and no fewer. */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const bugs = require("../bugs.json");
const browser = JSON.parse(fs.readFileSync(path.join(root, "results", "browser.json"), "utf8"));

function runUnitTests(version) {
  const out = path.join(os.tmpdir(), `stqa-${version}-${process.pid}.json`);
  spawnSync(process.execPath, [require.resolve("jest/bin/jest"), "--runInBand", "--json", `--outputFile=${out}`], {
    cwd: root,
    stdio: "ignore",
    env: { ...process.env, APP_VERSION: version }
  });
  const report = JSON.parse(fs.readFileSync(out, "utf8"));
  fs.unlinkSync(out);
  const tests = report.testResults.flatMap(file => file.assertionResults);
  if (!tests.length) {
    throw new Error(`No unit tests ran for ${version}`);
  }
  return { total: tests.length, failed: tests.filter(t => t.status !== "passed").map(t => t.title) };
}

function summary(version) {
  const cases = browser.versions[version];
  return {
    unit: runUnitTests(version),
    browser: { total: cases.length, failed: cases.filter(c => c.status === "FAIL").map(c => c.id) }
  };
}

const results = { browser: browser.browser, project: summary("project"), "with-bugs": summary("with-bugs") };
const sameList = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const problems = [];

if (results.project.unit.failed.length || results.project.browser.failed.length) {
  problems.push(`Project has failures: ${[...results.project.unit.failed, ...results.project.browser.failed].join(", ")}`);
}
for (const kind of ["unit", "browser"]) {
  const expected = bugs.flatMap(bug => bug[kind]);
  const actual = results["with-bugs"][kind].failed;
  if (!sameList(expected, actual)) {
    problems.push(`With Bugs, ${kind}: expected [${expected.join(", ")}] but got [${actual.join(", ")}]`);
  }
}

results.bugs = bugs.map(bug => {
  const failed = browser.versions["with-bugs"].find(c => c.id === bug.browser[0]);
  return { ...bug, expected: failed.expected, actual: failed.actual, screenshot: failed.screenshot };
});
results.cases = browser.versions.project.map((c, i) => {
  const other = browser.versions["with-bugs"][i];
  const pick = ({ status, screenshot }) => ({ status, screenshot });
  return { id: c.id, requirement: c.requirement, expected: c.expected, project: pick(c), "with-bugs": pick(other) };
});
const text = JSON.stringify(results, null, 2);
fs.writeFileSync(path.join(root, "results", "results.json"), `${text}\n`);
fs.writeFileSync(path.join(root, "results", "results.js"), `window.STQA_RESULTS = ${text};\n`);

const bugPages = results.bugs.map(bug => `## ${bug.id}: ${bug.title}

| | |
|---|---|
| **Severity** | ${bug.severity} |
| **Try it** | ${bug.steps} |
| **Expected** | ${bug.expected} |
| **Actual** | ${bug.actual} |
| **Where** | \`${bug.file}\`, \`${bug.function}\` |
| **Wrong code** | \`${bug.wrong}\` |
| **Correct code** | \`${bug.right}\` |
| **Found by** | ${bug.technique}: ${[...bug.unit, ...bug.browser].join("; ")} |

<img src="${bug.screenshot}" width="720" alt="${bug.id} in the With Bugs version"/>
`);
fs.writeFileSync(path.join(root, "BUGS.md"), `# Bugs in the With Bugs version

Written by \`npm run verify\` from \`bugs.json\` and the latest test run.

${bugPages.join("\n")}`);

for (const version of ["project", "with-bugs"]) {
  const { unit, browser: ui } = results[version];
  console.log(`${version.padEnd(10)} unit ${unit.total - unit.failed.length}/${unit.total}   browser ${ui.total - ui.failed.length}/${ui.total}`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`All ${bugs.length} planted bugs were found, and the Project version is clean.`);
