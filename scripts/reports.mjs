// Lists the reports readers have sent, newest first. For the owner:
//   node --env-file=.env.local scripts/reports.mjs [how many]
const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SECRET_KEY, for example with --env-file=.env.local.");
  process.exit(1);
}

const limit = Math.max(1, Number(process.argv[2]) || 50);
const response = await fetch(`${url}/rest/v1/reports?select=*&order=created_at.desc&limit=${limit}`, {
  headers: { apikey: key, "User-Agent": "studyquantum-reports" },
});
if (!response.ok) {
  console.error(`The database answered ${response.status}.`);
  process.exit(1);
}

// Readers wrote this text, so nothing in it may drive the terminal.
const clean = (value) => String(value ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/g, " ");

const reports = await response.json();
for (const report of reports) {
  console.log(`\n${clean(report.created_at)}  ${clean(report.kind)}  ${clean(report.browser)}`);
  console.log(`${clean(report.page)}${report.section ? `  (${clean(report.section)})` : ""}`);
  console.log(clean(report.message).replace(/^/gm, "    "));
}
console.log(`\n${reports.length} report${reports.length === 1 ? "" : "s"}.`);
