import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

dotenv.config({ path: join(root, ".env.local") });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gerekli.");
  process.exit(1);
}

const supabase = createClient(url, key);

const CLIENT_ID = "a0000001-0000-4000-8000-000000000001";
const PROJECT_ID = "a0000002-0000-4000-8000-000000000002";
const REF_PROJECT_ID = "a0000100-0000-4000-8000-000000000100";

const items = [
  {
    id: "a0000011-0000-4000-8000-000000000011",
    name: "Demir profil raflar",
    status: "external",
    description: "Profiller tamamlandı → boya aşamasında",
    sort_order: 1,
  },
  {
    id: "a0000012-0000-4000-8000-000000000012",
    name: "Raf mobilyaları (gövde)",
    status: "finishing",
    description:
      "Ebatçıdan alındı; LED/arkalık kanalları açıldı; minifix delikleri sıradaki",
    sort_order: 2,
  },
  {
    id: "a0000013-0000-4000-8000-000000000013",
    name: "Banko",
    status: "new",
    description: "Henüz başlamadı — detaylar sonra",
    sort_order: 3,
  },
  {
    id: "a0000014-0000-4000-8000-000000000014",
    name: "Dolap",
    status: "new",
    description: "Henüz başlamadı — detaylar sonra",
    sort_order: 4,
  },
  {
    id: "a0000015-0000-4000-8000-000000000015",
    name: "Duvar paneli",
    status: "new",
    description: "Henüz başlamadı — detaylar sonra",
    sort_order: 5,
  },
  {
    id: "a0000016-0000-4000-8000-000000000016",
    name: "Lavabo ünitesi",
    status: "new",
    description: "Henüz başlamadı — detaylar sonra",
    sort_order: 6,
  },
];

async function upsert(table, row, onConflict = "id") {
  const { error } = await supabase.from(table).upsert(row, { onConflict });
  if (error) throw new Error(`${table}: ${error.message}`);
}

const fieldNotes = [
  {
    id: "a0000041-0000-4000-8000-000000000041",
    project_id: PROJECT_ID,
    client_id: CLIENT_ID,
    content:
      "Sol duvar raf hattı — tavan yüksekliği 280 cm, elektrik panosu üstünde 40 cm boşluk bırakılacak.",
    measurements:
      "Duvar genişliği: 420 cm | Raf derinliği: 35 cm | Alt raf yüksekliği: 120 cm",
  },
  {
    id: "a0000042-0000-4000-8000-000000000042",
    project_id: PROJECT_ID,
    client_id: CLIENT_ID,
    content:
      "Banko ön cephe — kasa girişi sağ tarafta, lavabo ünitesi sol köşede birleşecek.",
    measurements: "Banko uzunluğu: 180 cm | Derinlik: 60 cm | Tezgah yüksekliği: 90 cm",
  },
];

async function ensureMaterialItems() {
  const materials = [
    {
      id: "a0000051-0000-4000-8000-000000000051",
      project_id: PROJECT_ID,
      project_item_id: "a0000011-0000-4000-8000-000000000011",
      name: "Kare profil 40×40",
      quantity: 12,
      unit: "m",
      notes: "Demirci — boya öncesi",
      sort_order: 1,
    },
    {
      id: "a0000052-0000-4000-8000-000000000052",
      project_id: PROJECT_ID,
      project_item_id: "a0000011-0000-4000-8000-000000000011",
      name: "Antrasit toz boya",
      quantity: 1,
      unit: "set",
      notes: "RAL 7016",
      sort_order: 2,
    },
    {
      id: "a0000053-0000-4000-8000-000000000053",
      project_id: PROJECT_ID,
      project_item_id: "a0000012-0000-4000-8000-000000000012",
      name: "MDF 18 mm",
      quantity: 4,
      unit: "levha",
      notes: "280×207 ebat — ebatçı",
      sort_order: 1,
    },
    {
      id: "a0000054-0000-4000-8000-000000000054",
      project_id: PROJECT_ID,
      project_item_id: "a0000012-0000-4000-8000-000000000012",
      name: "PVC kenar bant 0,8 mm",
      quantity: 45,
      unit: "m",
      notes: "Gövde dış kenarlar",
      sort_order: 2,
    },
    {
      id: "a0000055-0000-4000-8000-000000000055",
      project_id: PROJECT_ID,
      project_item_id: "a0000012-0000-4000-8000-000000000012",
      name: "Minifix bağlantı seti",
      quantity: 24,
      unit: "adet",
      notes: null,
      sort_order: 3,
    },
    {
      id: "a0000056-0000-4000-8000-000000000056",
      project_id: PROJECT_ID,
      project_item_id: "a0000012-0000-4000-8000-000000000012",
      name: "LED kanal profili",
      quantity: 3,
      unit: "m",
      notes: "Arkalık üst hattı",
      sort_order: 4,
    },
    {
      id: "a0000057-0000-4000-8000-000000000057",
      project_id: PROJECT_ID,
      project_item_id: null,
      name: "Vida ve bağlantı seti (genel)",
      quantity: 1,
      unit: "kutu",
      notes: "Proje geneli — montaj",
      sort_order: 1,
    },
  ];

  for (const item of materials) {
    await upsert("material_items", item);
  }
}

async function ensureProjectDeadline() {
  const { error } = await supabase
    .from("projects")
    .update({ deadline: "2026-07-10" })
    .eq("id", PROJECT_ID)
    .is("deadline", null);

  if (error) throw new Error(`projects deadline: ${error.message}`);
}

const referenceItems = [
  {
    id: "a0000101-0000-4000-8000-000000000101",
    name: "Demir profil raflar",
    unit_price: 18500,
    sort_order: 1,
  },
  {
    id: "a0000102-0000-4000-8000-000000000102",
    name: "Raf mobilyaları (gövde)",
    unit_price: 22500,
    sort_order: 2,
  },
  {
    id: "a0000103-0000-4000-8000-000000000103",
    name: "Banko",
    unit_price: 15200,
    sort_order: 3,
  },
  {
    id: "a0000104-0000-4000-8000-000000000104",
    name: "Dolap",
    unit_price: 11800,
    sort_order: 4,
  },
  {
    id: "a0000105-0000-4000-8000-000000000105",
    name: "Duvar paneli",
    unit_price: 8200,
    sort_order: 5,
  },
  {
    id: "a0000106-0000-4000-8000-000000000106",
    name: "Lavabo ünitesi",
    unit_price: 13800,
    sort_order: 6,
  },
];

async function ensureHistoricalReferenceProject() {
  const quoteLines = referenceItems.map((item) => ({
    id: `ref-line-${item.id.slice(-3)}`,
    description: item.name,
    quantity: 1,
    unit_price: item.unit_price,
    project_item_id: item.id,
  }));
  const total = quoteLines.reduce(
    (sum, line) => sum + line.quantity * line.unit_price,
    0
  );

  await upsert("projects", {
    id: REF_PROJECT_ID,
    client_id: CLIENT_ID,
    title: "Referans — Mağaza Teşhir (2025)",
    status: "done",
    description: "V3-A tahmin referansı — tamamlanmış benzer mağaza işi",
    deadline: "2025-02-15",
    priority: "normal",
    quoted_price: total,
    spec: {
      phase: "production",
      plan_status: "approved",
      estimated_deadline: "2025-02-15",
      estimated_price: total,
      quote: {
        lines: quoteLines,
        notes: "Referans teklif — V3-A tahmin seed",
        approved_at: "2025-01-05T10:00:00.000Z",
      },
    },
  });

  const { error: createdAtError } = await supabase
    .from("projects")
    .update({ created_at: "2025-01-01T08:00:00.000Z" })
    .eq("id", REF_PROJECT_ID);

  if (createdAtError) {
    throw new Error(`reference project created_at: ${createdAtError.message}`);
  }

  for (const item of referenceItems) {
    await upsert("project_items", {
      id: item.id,
      project_id: REF_PROJECT_ID,
      name: item.name,
      status: "done",
      description: "Referans bileşen",
      sort_order: item.sort_order,
    });
  }
}

async function ensureReminders() {
  const reminders = [
    {
      id: "a0000061-0000-4000-8000-000000000061",
      project_id: PROJECT_ID,
      project_item_id: null,
      title: "Kozmetik Dükkanı teslim tarihi",
      description: "Atakan Geçgel — en kısa zamanda teslim",
      reminder_type: "deadline",
      due_date: "2026-07-10",
      is_done: false,
      sort_order: 1,
    },
    {
      id: "a0000062-0000-4000-8000-000000000062",
      project_id: PROJECT_ID,
      project_item_id: "a0000011-0000-4000-8000-000000000011",
      title: "Profil boya işlemi — boyacıdan dönüş",
      description: "Demir profil raflar boya aşamasında; teslim öncesi takip et",
      reminder_type: "follow_up",
      due_date: "2026-07-08",
      is_done: false,
      sort_order: 2,
    },
    {
      id: "a0000063-0000-4000-8000-000000000063",
      project_id: PROJECT_ID,
      project_item_id: "a0000012-0000-4000-8000-000000000012",
      title: "Minifix bağlantı seti stok kontrolü",
      description: "24 adet gerekli — depoda yeterli mi kontrol et",
      reminder_type: "material",
      due_date: null,
      is_done: false,
      sort_order: 3,
    },
    {
      id: "a0000064-0000-4000-8000-000000000064",
      project_id: PROJECT_ID,
      project_item_id: "a0000012-0000-4000-8000-000000000012",
      title: "Minifix delikleri açılacak",
      description: "Raf mobilyaları gövde — sıradaki üretim adımı",
      reminder_type: "follow_up",
      due_date: "2026-07-09",
      is_done: false,
      sort_order: 4,
    },
  ];

  for (const reminder of reminders) {
    await upsert("reminders", reminder);
  }
}

async function ensureFieldNotes() {
  for (const note of fieldNotes) {
    await upsert("field_notes", note);
  }
}

async function seed() {
  const { data: existing } = await supabase
    .from("projects")
    .select("id")
    .eq("id", PROJECT_ID)
    .maybeSingle();

  if (existing) {
    console.log("Temel seed mevcut, saha notları, malzemeler, hatırlatmalar ve teslim tarihi kontrol ediliyor...");
    await ensureFieldNotes();
    await ensureMaterialItems();
    await ensureReminders();
    await ensureProjectDeadline();
    await ensureHistoricalReferenceProject();
    console.log("Saha notları, malzemeler, hatırlatmalar, teslim tarihi ve referans proje hazır.");
    return;
  }

  await upsert("clients", {
    id: CLIENT_ID,
    name: "Atakan Geçgel",
    notes: "Kozmetik dükkanı müşterisi",
  });

  await upsert("projects", {
    id: PROJECT_ID,
    client_id: CLIENT_ID,
    title: "Kozmetik Dükkanı",
    status: "active",
    description: "Kozmetik mağazası iç mekan mobilya ve raf işleri",
    deadline: "2026-07-10",
    priority: "urgent",
    spec: {},
  });

  for (const item of items) {
    await upsert("project_items", {
      id: item.id,
      project_id: PROJECT_ID,
      name: item.name,
      status: item.status,
      description: item.description,
      sort_order: item.sort_order,
    });
  }

  await upsert("external_steps", {
    id: "a0000021-0000-4000-8000-000000000021",
    project_id: PROJECT_ID,
    project_item_id: "a0000011-0000-4000-8000-000000000011",
    vendor_type: "demirci",
    description: "Demir profiller üretildi",
    status: "done",
    sort_order: 1,
  });

  await upsert("external_steps", {
    id: "a0000022-0000-4000-8000-000000000022",
    project_id: PROJECT_ID,
    project_item_id: "a0000011-0000-4000-8000-000000000011",
    vendor_type: "boyaci",
    description: "Profil boya işlemi",
    status: "in_progress",
    sort_order: 2,
  });

  const steps = [
    {
      id: "a0000031-0000-4000-8000-000000000031",
      name: "Ebatçıdan alındı",
      status: "done",
      sort_order: 1,
    },
    {
      id: "a0000032-0000-4000-8000-000000000032",
      name: "LED/arkalık kanalları açıldı",
      status: "done",
      sort_order: 2,
    },
    {
      id: "a0000033-0000-4000-8000-000000000033",
      name: "Minifix delikleri açılacak",
      status: "in_progress",
      sort_order: 3,
    },
  ];

  for (const step of steps) {
    await upsert("production_steps", {
      id: step.id,
      project_id: PROJECT_ID,
      project_item_id: "a0000012-0000-4000-8000-000000000012",
      name: step.name,
      status: step.status,
      sort_order: step.sort_order,
    });
  }

  const activities = [
    {
      project_id: PROJECT_ID,
      project_item_id: null,
      entity_type: "project",
      entity_id: PROJECT_ID,
      action: "created",
      new_value: { status: "active", priority: "urgent" },
      note: "Seed: Kozmetik dükkanı projesi oluşturuldu",
    },
    {
      project_id: PROJECT_ID,
      project_item_id: "a0000011-0000-4000-8000-000000000011",
      entity_type: "project_item",
      entity_id: "a0000011-0000-4000-8000-000000000011",
      action: "status_changed",
      new_value: { status: "external" },
      note: "Demir profil raflar — boya aşamasında",
    },
    {
      project_id: PROJECT_ID,
      project_item_id: "a0000012-0000-4000-8000-000000000012",
      entity_type: "project_item",
      entity_id: "a0000012-0000-4000-8000-000000000012",
      action: "status_changed",
      new_value: { status: "finishing" },
      note: "Raf mobilyaları — minifix delikleri sıradaki",
    },
  ];

  const { error: activityError } = await supabase.from("activities").insert(activities);
  if (activityError) throw new Error(`activities: ${activityError.message}`);

  await ensureFieldNotes();
  await ensureMaterialItems();
  await ensureReminders();
  await ensureHistoricalReferenceProject();

  console.log("Kozmetik dükkanı seed tamam.");
}

seed().catch((error) => {
  console.error("Seed hatası:", error instanceof Error ? error.message : error);
  process.exit(1);
});
