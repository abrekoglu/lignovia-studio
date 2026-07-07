import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import dotenv from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

dotenv.config({ path: join(root, ".env.local") });

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error(
    "DATABASE_URL eksik. Supabase Dashboard → Settings → Database → Connection string (URI) ekleyin."
  );
  process.exit(1);
}

const migrationPath = join(
  root,
  "supabase",
  "migrations",
  "20260707120000_initial_schema.sql"
);
const seedPath = join(root, "supabase", "seed.sql");

const client = new pg.Client({ connectionString: databaseUrl });

try {
  await client.connect();
  console.log("Migration uygulanıyor...");
  await client.query(readFileSync(migrationPath, "utf8"));
  console.log("Seed uygulanıyor...");
  await client.query(readFileSync(seedPath, "utf8"));
  console.log("V1-B tamam: tablolar + Kozmetik dükkanı seed hazır.");
} catch (error) {
  console.error("DB setup hatası:", error instanceof Error ? error.message : error);
  process.exit(1);
} finally {
  await client.end();
}
