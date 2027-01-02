// Prints every reply in full, with the name of any check that failed.
// Promptfoo's own table stops at 25 rows and cuts off long replies, which
// hides failures and makes human review impossible.
//
// Usage: node scripts/print-results.js results.json

const fs = require("fs");

const { results } = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).results;
const tally = {};

for (const r of results) {
  const test = r.testCase.description;
  const model = r.provider.label || r.provider.id;
  const failed = (r.gradingResult?.componentResults ?? []).filter((c) => !c.pass);

  console.log(`\n=== ${r.success ? "PASS" : "FAIL"} | ${model} | ${test}`);
  for (const c of failed) console.log(`  x ${c.assertion?.metric ?? c.assertion?.type}: ${c.reason}`);
  if (r.error && failed.length === 0) console.log(`  x error: ${r.error}`);
  console.log(r.response?.output ?? "(no reply)");

  tally[test] ??= {};
  tally[test][model] ??= { passed: 0, total: 0 };
  tally[test][model].total++;
  if (r.success) tally[test][model].passed++;
}

console.log("\n=== SUMMARY");
for (const [test, models] of Object.entries(tally)) {
  console.log(test);
  for (const [model, t] of Object.entries(models)) console.log(`  ${model}: ${t.passed}/${t.total}`);
}
