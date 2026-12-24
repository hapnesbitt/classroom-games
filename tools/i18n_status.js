// What each language in languages.js has so far, page by page. Run: node tools/i18n_status.js
// Fixed page text counts data-<lang> attributes against the elements that carry any translation; Primer counts its
// translated pages (topics.<lang>.js) and recorded clips (primer/voice/<lang>/). See I18N.md for what "done" means.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), REG = require(path.join(ROOT, "languages.js"));
const PAGES = ["primer/index.html", "primer/practice/index.html", "winter-i-spy/index.html"];   // pages that load lang.js
const LANG_ATTR = /\sdata-([a-z]{2,3})(?:-html|-label)?="/g;

function attrs(file) {
  const s = fs.readFileSync(path.join(ROOT, file), "utf8"), tags = s.match(/<[a-z][^>]*>/g) || [];
  const per = {}; let any = 0;
  tags.forEach((t) => {
    const seen = new Set(); let m; LANG_ATTR.lastIndex = 0;
    while ((m = LANG_ATTR.exec(t))) if (REG.get(m[1])) seen.add(m[1]);
    if (seen.size) any++;
    seen.forEach((l) => { per[l] = (per[l] || 0) + 1; });
  });
  return { any, per };
}
const rows = PAGES.map((f) => [f, attrs(f)]);
const clipsOf = (dir) => { try { return fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(".m4a")).length; } catch (e) { return 0; } };

console.log("language        status    " + PAGES.map((p) => p.replace(/\/index\.html$/, "").padEnd(18)).join("") + "primer pages   clips");
REG.list.forEach((l) => {
  const cells = rows.map(([, a]) => (l.code === "en" ? "source" : (a.per[l.code] || 0) + "/" + a.any).padEnd(18)).join("");
  const topics = l.code === "en" ? "source" : fs.existsSync(path.join(ROOT, "primer", "topics." + l.code + ".js")) ? "yes" : "no";
  const clips = l.code === "en" ? clipsOf("primer/voice") : clipsOf("primer/voice/" + l.code);
  console.log((l.native + " (" + l.code + ")").padEnd(16) + l.status.padEnd(10) + cells + topics.padEnd(15) + (clips || (l.clips ? 0 : "device voice")));
});
