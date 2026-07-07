import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const nextDir = join(root, ".next");

const checks = [
  {
    name: "neutral CRM theme marker",
    test: (css) => /--crm-theme:\s*neutral/i.test(css),
  },
  {
    name: "Inter font variable",
    test: (css) => /--font-inter|"Inter"/i.test(css),
  },
];

function collectCssFiles(dir, files = []) {
  if (!existsSync(dir)) {
    return files;
  }

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectCssFiles(path, files);
    } else if (entry.isFile() && entry.name.endsWith(".css")) {
      files.push(path);
    }
  }

  return files;
}

if (!existsSync(nextDir)) {
  console.error("verify:theme — .next yok. Önce: npm run build");
  process.exit(1);
}

const cssDirs = [
  join(nextDir, "static", "chunks"),
  join(nextDir, "dev", "static", "chunks"),
];

const cssFiles = cssDirs.flatMap((dir) => collectCssFiles(dir));
const bundledCss = cssFiles.map((file) => readFileSync(file, "utf8")).join("\n");

if (cssFiles.length === 0) {
  console.error("verify:theme — derlenmiş CSS bulunamadı. npm run build çalıştır.");
  process.exit(1);
}

const failed = checks.filter(({ test }) => !test(bundledCss));

if (failed.length > 0) {
  console.error("verify:theme — tema token'ları derlenmiş CSS'te yok:");
  for (const { name } of failed) {
    console.error(`  - ${name}`);
  }
  console.error("Kontrol: app/globals.css :root dosya sonunda mı? layout.tsx Inter className?");
  process.exit(1);
}

console.log(`verify:theme OK (${cssFiles.length} CSS dosyası)`);
