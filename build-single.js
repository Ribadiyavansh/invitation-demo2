// Optional: builds invitation-single.html with every photo (and music) embedded as base64,
// so the invitation can be shared as ONE file (WhatsApp, email, Drive).
// Usage (from this folder):  node build-single.js
const fs = require("fs");
const path = require("path");

const root = __dirname;
const MIME = { ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png" };

const embed = {};
const imgDir = path.join(root, "images");
if (fs.existsSync(imgDir)) {
  for (const file of fs.readdirSync(imgDir)) {
    const ext = path.extname(file).toLowerCase();
    const base = "images/" + path.basename(file, ext);
    if (!MIME[ext] || embed[base] || base === "images/og-cover") continue;
    embed[base] = `data:${MIME[ext]};base64,` + fs.readFileSync(path.join(imgDir, file)).toString("base64");
    console.log("embedded", "images/" + file);
  }
}
const music = path.join(root, "audio", "music.mp3");
if (fs.existsSync(music)) {
  embed["audio/music.mp3"] = "data:audio/mpeg;base64," + fs.readFileSync(music).toString("base64");
  console.log("embedded audio/music.mp3");
}

let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const at = html.indexOf("<script>");
html = html.slice(0, at) + `<script>window.__EMBED=${JSON.stringify(embed)};</script>\n` + html.slice(at);

const out = path.join(root, "invitation-single.html");
fs.writeFileSync(out, html);
console.log(`wrote ${path.basename(out)} (${(fs.statSync(out).size / 1048576).toFixed(2)} MB)`);
