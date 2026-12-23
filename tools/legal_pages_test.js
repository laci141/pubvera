// Legal pages test.
//
// Run: node tools/legal_pages_test.js
//
// terms.html was cut off in the middle of a sentence from its first commit
// (d30fadc) until 2026-12-23, and both pages still described plans and trials
// after Pubvera became free. This checks that each page is complete and that
// the old wording does not come back. Plain node, no dependencies.
"use strict";
const fs = require("fs");
const path = require("path");

let failed = 0;
function check(label, ok) {
  if (!ok) failed++;
  console.log((ok ? "PASS" : "FAIL") + "  " + label);
}

for (const [file, other] of [["privacy.html", "/terms.html"], ["terms.html", "/privacy.html"]]) {
  const html = fs.readFileSync(path.join(__dirname, "..", file), "utf8").replace(/\r\n/g, "\n").trimEnd();
  const text = html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  check(file + " ends with </html>", html.endsWith("</html>"));
  for (const tag of ["main", "footer", "div", "p", "ul", "li", "table", "h2"]) {
    const open = (html.match(new RegExp("<" + tag + "[\\s>]", "g")) || []).length;
    const close = (html.match(new RegExp("</" + tag + ">", "g")) || []).length;
    check(file + " <" + tag + "> balanced (" + open + "/" + close + ")", open === close);
  }
  check(file + " links to " + other, html.includes('href="' + other + '"'));
  check(file + " has no plan or subscription wording",
    !/\b(your|a|the) plan\b|\bplan (limits?|and)\b|subscription|when a trial ends|free trial/i.test(text));
}

if (failed) {
  console.error(failed + " check(s) failed");
  process.exit(1);
}
console.log("all legal page checks pass");
