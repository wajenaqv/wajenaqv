// Fills the "live" part of both headers with each project's latest release.
// Run by .github/workflows/live.yml once a day; locally: node .github/scripts/live.mjs
// It only rewrites the lines between <!-- live:start --> and <!-- live:end -->.
import { readFileSync, writeFileSync } from "node:fs";

const OWNER = "wajenaqv";
const PROJECTS = ["afterglow", "hubtty", "nubless"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

async function latest(repo) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "profile-readme" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${repo}/releases/latest`, { headers });
  if (!res.ok) return null; // no release yet: the name is shown alone
  const r = await res.json();
  return { tag: r.tag_name, at: new Date(r.published_at) };
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const day = (d) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;

const rel = await Promise.all(PROJECTS.map(latest));
const newest = rel.reduce((a, r, i) => (r && (!a || r.at > a.r.at) ? { r, i } : a), null);
const note = newest ? `# newest release: ${PROJECTS[newest.i]}, ${day(newest.r.at)}` : "# hobby projects, Rust";

// Desktop: one line, each folder with its version.
const desk = PROJECTS.map((p, i) => {
  const v = rel[i] ? `<tspan class="dim"> ${esc(rel[i].tag)}</tspan>` : "";
  return `<tspan class="out">${p}/</tspan>${v}`;
}).join("   ");
const desktop = [
  `<text x="28" y="343" xml:space="preserve" class="ln l6">${desk}</text>`,
  `<text x="504" y="343" xml:space="preserve" class="ln l6 dim">${esc(note)}</text>`,
];

// Phone: a row per project, versions in a column, the note under them.
const pad = Math.max(...PROJECTS.map((p) => p.length)) + 3;
const mobile = PROJECTS.map((p, i) => {
  const name = `${p}/`.padEnd(pad);
  const v = rel[i] ? `<tspan class="dim">${esc(rel[i].tag)}</tspan>` : "";
  return `<text x="24" y="${478 + i * 20}" xml:space="preserve" class="ln l6"><tspan class="out">${name}</tspan>${v}</text>`;
});
mobile.push(`<text x="24" y="${478 + PROJECTS.length * 20}" xml:space="preserve" class="ln l6 dim">${esc(note)}</text>`);

function fill(file, lines) {
  const src = readFileSync(file, "utf8");
  const out = src.replace(
    /<!-- live:start -->[\s\S]*?<!-- live:end -->/,
    () => ["<!-- live:start -->", ...lines.map((l) => `      ${l}`), "      <!-- live:end -->"].join("\n"),
  );
  if (out === src) return false;
  writeFileSync(file, out);
  return true;
}

const changed = [fill("header.svg", desktop), fill("header-mobile.svg", mobile)].some(Boolean);
console.log(changed ? "headers updated" : "no change");
console.log(PROJECTS.map((p, i) => `${p} ${rel[i]?.tag ?? "-"}`).join(", "));
