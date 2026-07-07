export type ProductionStepTemplateStep = {
  name: string;
  notes?: string | null;
};

export type ProductionStepTemplate = {
  id: string;
  name: string;
  description: string;
  steps: ProductionStepTemplateStep[];
};

export const PRODUCTION_STEP_TEMPLATES: ProductionStepTemplate[] = [
  {
    id: "mobilya_genel",
    name: "Genel mobilya",
    description: "CNC kesimden montaja standart atölye akışı",
    steps: [
      { name: "Malzeme kontrolü" },
      { name: "CNC kesim" },
      { name: "Kenar bantlama" },
      { name: "Delik / kanal işlemleri" },
      { name: "Zımpara" },
      { name: "Montaj" },
      { name: "Son kontrol" },
    ],
  },
  {
    id: "raf_sistemi",
    name: "Raf / dolap",
    description: "Ebatçıdan montaja raf ve dolap bileşenleri",
    steps: [
      { name: "Ebatçıdan alındı" },
      { name: "LED / arkalık kanalları açıldı" },
      { name: "Minifix delikleri açılacak" },
      { name: "Montaj" },
      { name: "Son kontrol" },
    ],
  },
  {
    id: "metal_ahsap",
    name: "Metal + ahşap",
    description: "Dış tedarik alımı ve birleştirme içeren karma işler",
    steps: [
      { name: "Demirciden alındı" },
      { name: "Ebatçıdan alındı" },
      { name: "Birleştirme / montaj" },
      { name: "Cila / boya" },
      { name: "Son kontrol" },
    ],
  },
];

export const DEFAULT_PRODUCTION_STEP_TEMPLATE_ID = "mobilya_genel";

export function getProductionStepTemplate(
  templateId: string
): ProductionStepTemplate | undefined {
  return PRODUCTION_STEP_TEMPLATES.find((template) => template.id === templateId);
}

export function getDefaultProductionStepTemplate(): ProductionStepTemplate {
  return (
    getProductionStepTemplate(DEFAULT_PRODUCTION_STEP_TEMPLATE_ID) ??
    PRODUCTION_STEP_TEMPLATES[0]
  );
}
