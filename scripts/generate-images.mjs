import { writeFileSync, mkdirSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", "client", "public", "images");
mkdirSync(outDir, { recursive: true });

function wrap(id, bgFrom, bgTo, label, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgFrom}"/>
      <stop offset="100%" stop-color="${bgTo}"/>
    </linearGradient>
    <linearGradient id="dev${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f5f7fa"/>
      <stop offset="100%" stop-color="#c9d2dc"/>
    </linearGradient>
    <filter id="shadow${id}" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000" flood-opacity="0.35"/>
    </filter>
  </defs>
  <rect width="400" height="400" fill="url(#bg${id})"/>
  <g filter="url(#shadow${id})">${inner}</g>
  <text x="200" y="360" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="600" fill="#ffffff" text-anchor="middle" opacity="0.92">${label}</text>
</svg>`;
}

function phone(id, bgFrom, bgTo, label, accent) {
  const inner = `
    <rect x="155" y="100" width="90" height="185" rx="22" fill="url(#dev${id})" stroke="#8a95a3" stroke-width="1.5"/>
    <rect x="163" y="118" width="74" height="140" rx="3" fill="${accent}"/>
    <rect x="185" y="126" width="30" height="4" rx="2" fill="#0003"/>
    <circle cx="200" cy="270" r="7" fill="#dfe4ea" stroke="#8a95a3" stroke-width="1"/>
  `;
  return wrap(id, bgFrom, bgTo, label, inner);
}

function laptop(id, bgFrom, bgTo, label, accent) {
  const inner = `
    <rect x="120" y="110" width="160" height="105" rx="6" fill="url(#dev${id})" stroke="#8a95a3" stroke-width="1.5"/>
    <rect x="130" y="120" width="140" height="85" rx="2" fill="${accent}"/>
    <path d="M95 215 h210 l16 32 a6 6 0 0 1 -6 8 h-230 a6 6 0 0 1 -6 -8 z" fill="url(#dev${id})" stroke="#8a95a3" stroke-width="1.5"/>
    <rect x="180" y="223" width="40" height="4" rx="2" fill="#8a95a3"/>
  `;
  return wrap(id, bgFrom, bgTo, label, inner);
}

function monitor(id, bgFrom, bgTo, label, accent) {
  const inner = `
    <rect x="100" y="95" width="200" height="130" rx="8" fill="url(#dev${id})" stroke="#8a95a3" stroke-width="1.5"/>
    <rect x="112" y="107" width="176" height="106" rx="2" fill="${accent}"/>
    <rect x="188" y="225" width="24" height="30" fill="url(#dev${id})"/>
    <rect x="150" y="253" width="100" height="12" rx="4" fill="url(#dev${id})" stroke="#8a95a3" stroke-width="1"/>
  `;
  return wrap(id, bgFrom, bgTo, label, inner);
}

const items = [
  { file: "galaxy-s24.svg", kind: "phone", from: "#141e30", to: "#243b55", label: "Samsung Galaxy S24", accent: "#1f6feb" },
  { file: "iphone-15.svg", kind: "phone", from: "#232526", to: "#414345", label: "iPhone 15", accent: "#2b2f36" },
  { file: "nokia-edge.svg", kind: "phone", from: "#2c3e50", to: "#4b6584", label: "Nokia Edge", accent: "#0f766e" },
  { file: "inspiron-15.svg", kind: "laptop", from: "#0f2027", to: "#2c5364", label: "Dell Inspiron 15", accent: "#0ea5e9" },
  { file: "macbook-pro.svg", kind: "laptop", from: "#3a3a3a", to: "#1c1c1c", label: "MacBook Pro 14", accent: "#111318" },
  { file: "thinkpad.svg", kind: "laptop", from: "#1f1c2c", to: "#928dab", label: "Lenovo ThinkPad", accent: "#7f1d1d" },
  { file: "apple-monitor.svg", kind: "monitor", from: "#134e5e", to: "#71b280", label: "Apple Monitor 24", accent: "#334155" },
  { file: "ultrasharp-27.svg", kind: "monitor", from: "#0f3460", to: "#16537e", label: "Dell UltraSharp 27", accent: "#1e3a8a" }
];

const builders = { phone, laptop, monitor };

items.forEach((item, i) => {
  const svg = builders[item.kind](i, item.from, item.to, item.label, item.accent);
  writeFileSync(join(outDir, item.file), svg, "utf-8");
  console.log("wrote", item.file);
});
