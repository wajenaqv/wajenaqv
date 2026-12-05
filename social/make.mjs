// Social preview cards (1280x640) for the project repos, in the header's terminal look.
// Writes social/<repo>.html, then renders each to social/<repo>.png with headless Edge.
// Run on Windows from the repo root: node social/make.mjs
// Needs the AfterGlow checkout next to this one (for its icon and the JetBrains Mono font).
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const PROJ = resolve("..");
const FONT = `${PROJ}/afterglow/node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin`;
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

const CARDS = [
  {
    repo: "afterglow",
    icon: `${PROJ}/afterglow/assets/icon/app.svg`,
    zoom: 1024 / 824, // the app icon has a margin inside its square
    name: "AfterGlow",
    about: "Living ASCII wallpapers that glow when something is waiting for you.",
    tags: ["Rust", "Tauri v2", "Windows", "macOS"],
  },
  {
    repo: "hubtty",
    icon: `${PROJ}/hubtty/assets/icon.svg`,
    name: "hubtty",
    about: "A local, no-cloud controller for the HM Lab HubX USB hub and its screen.",
    tags: ["Rust", "Tauri v2", "USB HID"],
  },
  {
    repo: "nubless",
    icon: `${PROJ}/knob/assets/icon.svg`,
    name: "nubless",
    about: "Your monitor's settings from the desktop, for when its buttons break.",
    tags: ["Rust", "DDC/CI", "Windows"],
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function html(c) {
  const icon = readFileSync(c.icon, "utf8");
  return `<!doctype html><meta charset="utf-8">
<style>
@font-face { font-family: JBM; src: url("${pathToFileURL(FONT + "-400-normal.woff2")}"); font-weight: 400; }
@font-face { font-family: JBM; src: url("${pathToFileURL(FONT + "-700-normal.woff2")}"); font-weight: 700; }
* { margin: 0; box-sizing: border-box; }
html, body { width: 1280px; height: 640px; background: #000; overflow: hidden; }
body { font-family: JBM, monospace; font-variant-ligatures: none; color: #33ff99; }
.win { position: absolute; inset: 0; background: #000;
  background-image: radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,.5)); }
.bar { height: 52px; background: #0a140f; display: flex; align-items: center; padding: 0 24px; gap: 12px; }
.dot { width: 14px; height: 14px; border-radius: 50%; background: #1f3a2c; }
.title { position: absolute; left: 0; right: 0; top: 0; height: 52px; line-height: 52px; text-align: center;
  color: #4d8f6e; font-size: 20px; }
.main { position: absolute; top: 52px; left: 0; right: 0; bottom: 0; display: flex; align-items: center;
  padding: 0 80px; gap: 72px; }
.icon { width: 300px; height: 300px; flex: none; filter: drop-shadow(0 0 24px rgba(51,255,153,.25)); }
.icon svg { width: 100%; height: 100%; display: block; }
.text { flex: 1; }
.ps { color: #4d8f6e; font-size: 26px; margin-bottom: 18px; }
.ps b { color: #fff; font-weight: 400; }
h1 { font-size: 92px; font-weight: 700; line-height: 1; letter-spacing: -1px; margin-bottom: 28px;
  background: linear-gradient(#ffffff, #33ff99); -webkit-background-clip: text; color: transparent;
  filter: drop-shadow(0 0 10px rgba(51,255,153,.45)); }
.about { font-size: 33px; line-height: 1.35; color: #33ff99; margin-bottom: 30px;
  text-shadow: 0 0 8px rgba(51,255,153,.35); }
.tags { font-size: 26px; color: #7dffc0; }
.tags span + span::before { content: "  ·  "; color: #4d8f6e; white-space: pre; }
.url { position: absolute; left: 80px; bottom: 34px; font-size: 22px; color: #4d8f6e; }
.url i { display: inline-block; width: 13px; height: 24px; background: #33ff99; vertical-align: -4px; margin-left: 6px; }
</style>
<div class="win">
  <div class="bar"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
  <div class="title">wajih@dubai: ~/after-hours/${esc(c.repo)}</div>
  <div class="main">
    <div class="icon"${c.zoom ? ` style="transform: scale(${c.zoom})"` : ""}>${icon}</div>
    <div class="text">
      <div class="ps">$ <b>cat README.md</b></div>
      <h1>${esc(c.name)}</h1>
      <div class="about">${esc(c.about)}</div>
      <div class="tags">${c.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
    </div>
  </div>
  <div class="url">$ open github.com/wajenaqv/${esc(c.repo)}<i></i></div>
</div>`;
}

for (const c of CARDS) {
  const page = resolve(`social/${c.repo}.html`);
  writeFileSync(page, html(c));
  execFileSync(EDGE, [
    "--headless", "--disable-gpu", `--user-data-dir=${resolve("social/.edge")}`, "--hide-scrollbars", "--force-device-scale-factor=1",
    "--window-size=1280,640", "--virtual-time-budget=3000",
    `--screenshot=${resolve(`social/${c.repo}.png`)}`, pathToFileURL(page).href,
  ], { stdio: "ignore" });
  console.log(`social/${c.repo}.png`);
}
