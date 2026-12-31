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

for (const [file, other] of [["privacy.html", "/terms.html"], ["terms.html", "/privacy.html"], ["grantvera-connector.html", "/privacy.html"], ["retractis-connector.html", "/privacy.html"], ["recallis-connector.html", "/privacy.html"], ["trialvera-connector.html", "/privacy.html"]]) {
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

// Facts the pages must state, and a connector page with what the directory asks for.
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const privacy = read("privacy.html"), connector = read("grantvera-connector.html");
check("privacy.html names both apps that can remember the key", privacy.includes("Corpova and Trialvera can remember the key"));
check("privacy.html covers the connectors", privacy.includes("Using Pubvera from Claude") && privacy.includes("without a sign-in"));
check("connector page shows the Grants.gov notice", connector.includes("This product uses the Grants.gov API but is not endorsed or certified by the U.S. Department of Health and Human Services."));
const index = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
for (const app of ["grantvera", "retractis", "recallis", "trialvera"]) {
  const file = app + "-connector.html", page = read(file);
  check(file + " has the server address", page.includes("https://" + app + ".pubvera.com/mcp"));
  check(file + " has a contact", page.includes("laszlokasa6@gmail.com"));
  const examples = (page.match(/Example questions(.*?)Limits/) || ["", ""])[1].match(/[?.](?= |$)/g) || [];
  check(file + " has at least 3 example questions (" + examples.length + ")", examples.length >= 3);
  check("index.html links to " + file, index.includes('href="/' + file + '"'));
}

if (failed) {
  console.error(failed + " check(s) failed");
  process.exit(1);
}
console.log("all legal page checks pass");
