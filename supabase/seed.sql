-- V1-B seed: Kozmetik dükkanı (Atakan Geçgel)

INSERT INTO clients (id, name, notes)
VALUES (
  'a0000001-0000-4000-8000-000000000001',
  'Atakan Geçgel',
  'Kozmetik dükkanı müşterisi'
);

INSERT INTO projects (
  id,
  client_id,
  title,
  status,
  description,
  deadline,
  priority
)
VALUES (
  'a0000002-0000-4000-8000-000000000002',
  'a0000001-0000-4000-8000-000000000001',
  'Kozmetik Dükkanı',
  'active',
  'Kozmetik mağazası iç mekan mobilya ve raf işleri',
  '2026-07-10',
  'urgent'
);

INSERT INTO project_items (id, project_id, name, status, description, sort_order)
VALUES
  (
    'a0000011-0000-4000-8000-000000000011',
    'a0000002-0000-4000-8000-000000000002',
    'Demir profil raflar',
    'external',
    'Profiller tamamlandı → boya aşamasında',
    1
  ),
  (
    'a0000012-0000-4000-8000-000000000012',
    'a0000002-0000-4000-8000-000000000002',
    'Raf mobilyaları (gövde)',
    'finishing',
    'Ebatçıdan alındı; LED/arkalık kanalları açıldı; minifix delikleri sıradaki',
    2
  ),
  (
    'a0000013-0000-4000-8000-000000000013',
    'a0000002-0000-4000-8000-000000000002',
    'Banko',
    'new',
    'Henüz başlamadı — detaylar sonra',
    3
  ),
  (
    'a0000014-0000-4000-8000-000000000014',
    'a0000002-0000-4000-8000-000000000002',
    'Dolap',
    'new',
    'Henüz başlamadı — detaylar sonra',
    4
  ),
  (
    'a0000015-0000-4000-8000-000000000015',
    'a0000002-0000-4000-8000-000000000002',
    'Duvar paneli',
    'new',
    'Henüz başlamadı — detaylar sonra',
    5
  ),
  (
    'a0000016-0000-4000-8000-000000000016',
    'a0000002-0000-4000-8000-000000000002',
    'Lavabo ünitesi',
    'new',
    'Henüz başlamadı — detaylar sonra',
    6
  );

INSERT INTO external_steps (
  id,
  project_id,
  project_item_id,
  vendor_type,
  description,
  status,
  sort_order
)
VALUES
  (
    'a0000021-0000-4000-8000-000000000021',
    'a0000002-0000-4000-8000-000000000002',
    'a0000011-0000-4000-8000-000000000011',
    'demirci',
    'Demir profiller üretildi',
    'done',
    1
  ),
  (
    'a0000022-0000-4000-8000-000000000022',
    'a0000002-0000-4000-8000-000000000002',
    'a0000011-0000-4000-8000-000000000011',
    'boyaci',
    'Profil boya işlemi',
    'in_progress',
    2
  );

INSERT INTO production_steps (
  id,
  project_id,
  project_item_id,
  name,
  status,
  sort_order
)
VALUES
  (
    'a0000031-0000-4000-8000-000000000031',
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'Ebatçıdan alındı',
    'done',
    1
  ),
  (
    'a0000032-0000-4000-8000-000000000032',
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'LED/arkalık kanalları açıldı',
    'done',
    2
  ),
  (
    'a0000033-0000-4000-8000-000000000033',
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'Minifix delikleri açılacak',
    'in_progress',
    3
  );

INSERT INTO field_notes (
  id,
  project_id,
  client_id,
  content,
  measurements
)
VALUES
  (
    'a0000041-0000-4000-8000-000000000041',
    'a0000002-0000-4000-8000-000000000002',
    'a0000001-0000-4000-8000-000000000001',
    'Sol duvar raf hattı — tavan yüksekliği 280 cm, elektrik panosu üstünde 40 cm boşluk bırakılacak.',
    'Duvar genişliği: 420 cm | Raf derinliği: 35 cm | Alt raf yüksekliği: 120 cm'
  ),
  (
    'a0000042-0000-4000-8000-000000000042',
    'a0000002-0000-4000-8000-000000000002',
    'a0000001-0000-4000-8000-000000000001',
    'Banko ön cephe — kasa girişi sağ tarafta, lavabo ünitesi sol köşede birleşecek.',
    'Banko uzunluğu: 180 cm | Derinlik: 60 cm | Tezgah yüksekliği: 90 cm'
  );

INSERT INTO material_items (
  id,
  project_id,
  project_item_id,
  name,
  quantity,
  unit,
  notes,
  sort_order
)
VALUES
  (
    'a0000051-0000-4000-8000-000000000051',
    'a0000002-0000-4000-8000-000000000002',
    'a0000011-0000-4000-8000-000000000011',
    'Kare profil 40×40',
    12,
    'm',
    'Demirci — boya öncesi',
    1
  ),
  (
    'a0000052-0000-4000-8000-000000000052',
    'a0000002-0000-4000-8000-000000000002',
    'a0000011-0000-4000-8000-000000000011',
    'Antrasit toz boya',
    1,
    'set',
    'RAL 7016',
    2
  ),
  (
    'a0000053-0000-4000-8000-000000000053',
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'MDF 18 mm',
    4,
    'levha',
    '280×207 ebat — ebatçı',
    1
  ),
  (
    'a0000054-0000-4000-8000-000000000054',
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'PVC kenar bant 0,8 mm',
    45,
    'm',
    'Gövde dış kenarlar',
    2
  ),
  (
    'a0000055-0000-4000-8000-000000000055',
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'Minifix bağlantı seti',
    24,
    'adet',
    NULL,
    3
  ),
  (
    'a0000056-0000-4000-8000-000000000056',
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'LED kanal profili',
    3,
    'm',
    'Arkalık üst hattı',
    4
  ),
  (
    'a0000057-0000-4000-8000-000000000057',
    'a0000002-0000-4000-8000-000000000002',
    NULL,
    'Vida ve bağlantı seti (genel)',
    1,
    'kutu',
    'Proje geneli — montaj',
    1
  );

INSERT INTO reminders (
  id,
  project_id,
  project_item_id,
  title,
  description,
  reminder_type,
  due_date,
  is_done,
  sort_order
)
VALUES
  (
    'a0000061-0000-4000-8000-000000000061',
    'a0000002-0000-4000-8000-000000000002',
    NULL,
    'Kozmetik Dükkanı teslim tarihi',
    'Atakan Geçgel — en kısa zamanda teslim',
    'deadline',
    '2026-07-10',
    false,
    1
  ),
  (
    'a0000062-0000-4000-8000-000000000062',
    'a0000002-0000-4000-8000-000000000002',
    'a0000011-0000-4000-8000-000000000011',
    'Profil boya işlemi — boyacıdan dönüş',
    'Demir profil raflar boya aşamasında; teslim öncesi takip et',
    'follow_up',
    '2026-07-08',
    false,
    2
  ),
  (
    'a0000063-0000-4000-8000-000000000063',
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'Minifix bağlantı seti stok kontrolü',
    '24 adet gerekli — depoda yeterli mi kontrol et',
    'material',
    NULL,
    false,
    3
  ),
  (
    'a0000064-0000-4000-8000-000000000064',
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'Minifix delikleri açılacak',
    'Raf mobilyaları gövde — sıradaki üretim adımı',
    'follow_up',
    '2026-07-09',
    false,
    4
  );

INSERT INTO activities (
  project_id,
  project_item_id,
  entity_type,
  entity_id,
  action,
  new_value,
  note
)
VALUES
  (
    'a0000002-0000-4000-8000-000000000002',
    NULL,
    'project',
    'a0000002-0000-4000-8000-000000000002',
    'created',
    '{"status": "active", "priority": "urgent"}'::jsonb,
    'Seed: Kozmetik dükkanı projesi oluşturuldu'
  ),
  (
    'a0000002-0000-4000-8000-000000000002',
    'a0000011-0000-4000-8000-000000000011',
    'project_item',
    'a0000011-0000-4000-8000-000000000011',
    'status_changed',
    '{"status": "external"}'::jsonb,
    'Demir profil raflar — boya aşamasında'
  ),
  (
    'a0000002-0000-4000-8000-000000000002',
    'a0000012-0000-4000-8000-000000000012',
    'project_item',
    'a0000012-0000-4000-8000-000000000012',
    'status_changed',
    '{"status": "finishing"}'::jsonb,
    'Raf mobilyaları — minifix delikleri sıradaki'
  );
