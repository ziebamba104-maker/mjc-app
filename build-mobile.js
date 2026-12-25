const fs = require("node:fs");
const path = require("node:path");

const source = __dirname;
const target = path.join(source, "build-mobile");
const files = [
  "index.html",
  "download.html",
  "styles.css",
  "app.js",
  "daily-verse.js",
  "quiz-feedback.js",
  "quiz-stats.js",
  "welcome-intro.js",
  "ai-assistant.js",
  "ai-assistant-runtime.mjs",
  "ai-assistant-worker.js",
  "app-config.js",
  "firebase-client.js",
  "bible-fr.json",
  "christmas-tree-gospel.jpg",
  "christmas-tree-stars.jpg",
  "snowball-photo.jpg",
  "mjc-logo-new.png",
  "pwa-icon-180.png",
  "pwa-icon-192.png",
  "pwa-icon-512.png",
  "manifest.webmanifest",
  "sw.js"
];

fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(target, { recursive: true });
for (const file of files) {
  fs.copyFileSync(path.join(source, file), path.join(target, file));
}
console.log("Application mobile construite dans build-mobile/");
