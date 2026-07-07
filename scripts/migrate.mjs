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

const pendingMigrations = [
  {
    file: "20260707140000_material_items.sql",
    table: "material_items",
  },
  {
    file: "20260707150000_reminders.sql",
    table: "reminders",
  },
];

const client = new pg.Client({ connectionString: databaseUrl });

async function tableExists(tableName) {
  const { rows } = await client.query(
    `SELECT 1
     FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name = $1
     LIMIT 1`,
    [tableName]
  );
  return rows.length > 0;
}

try {
  await client.connect();

  for (const migration of pendingMigrations) {
    if (await tableExists(migration.table)) {
      console.log(`Atlandı (mevcut): ${migration.table}`);
      continue;
    }

    const sql = readFileSync(
      join(root, "supabase", "migrations", migration.file),
      "utf8"
    );
    console.log(`Uygulanıyor: ${migration.file}`);
    await client.query(sql);
    console.log(`Tamam: ${migration.file}`);
  }

  console.log("Migration tamam.");
} catch (error) {
  console.error("Migration hatası:", error instanceof Error ? error.message : error);
  process.exit(1);
} finally {
  await client.end();
}
