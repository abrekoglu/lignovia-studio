import { chatCompletion, isAiConfigured } from "@/lib/ai/client";
import {
  collectComponentSuggestionContext,
  serializeComponentSuggestionContext,
  type ComponentSuggestionContext,
} from "@/lib/ai/component-suggestion-context";
import type {
  ComponentSuggestionItem,
  ComponentSuggestionResult,
  LlmComponentSuggestionResponse,
} from "@/lib/ai/types";
import { formatFieldMeasurementsDisplay } from "@/lib/field-notes/measurements";
import { tr } from "@/lib/i18n/tr";

const MAX_SUGGESTIONS = 12;

function createItemId(): string {
  return crypto.randomUUID();
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function existingComponentNames(context: ComponentSuggestionContext): Set<string> {
  return new Set(
    context.existingComponents.map((item) => normalizeName(item.name))
  );
}

function discoveryHaystack(context: ComponentSuggestionContext): string {
  return [
    context.project.title,
    context.project.description ?? "",
    ...context.fieldNotes.map(
      (note) =>
        `${note.content} ${formatFieldMeasurementsDisplay(note.measurements) ?? ""}`
    ),
  ]
    .join(" ")
    .toLowerCase();
}

function dedupeSuggestions(
  items: { name: string; description: string | null; reason: string }[],
  context: ComponentSuggestionContext
): ComponentSuggestionItem[] {
  const existing = existingComponentNames(context);
  const seen = new Set<string>();
  const result: ComponentSuggestionItem[] = [];

  for (const item of items) {
    const name = item.name.trim();
    if (!name) {
      continue;
    }

    const key = normalizeName(name);
    if (existing.has(key) || seen.has(key)) {
      continue;
    }

    seen.add(key);
    result.push({
      id: createItemId(),
      name,
      description: item.description?.trim() || null,
      reason: item.reason.trim() || tr.componentSuggestionDefaultReason,
    });

    if (result.length >= MAX_SUGGESTIONS) {
      break;
    }
  }

  return result;
}

type HeuristicComponent = {
  name: string;
  description: string | null;
  reason: string;
};

function pickHeuristicComponents(context: ComponentSuggestionContext): HeuristicComponent[] {
  const haystack = discoveryHaystack(context);

  if (/gardrop|dolap|giyinme/.test(haystack)) {
    return [
      { name: "Gövde", description: "Ana kasa ve yan paneller", reason: tr.componentSuggestionHeuristicReason },
      { name: "Kapak", description: "Ön kapaklar ve menteşe bölgeleri", reason: tr.componentSuggestionHeuristicReason },
      { name: "Raf", description: "İç raf tablaları", reason: tr.componentSuggestionHeuristicReason },
      { name: "Çekmece", description: "Çekmece kasaları ve önleri", reason: tr.componentSuggestionHeuristicReason },
      { name: "Üst tabla", description: "Üst kapak / taç", reason: tr.componentSuggestionHeuristicReason },
    ];
  }

  if (/mutfak/.test(haystack)) {
    return [
      { name: "Alt dolap", description: "Alt gövde modülleri", reason: tr.componentSuggestionHeuristicReason },
      { name: "Üst dolap", description: "Asma üst modüller", reason: tr.componentSuggestionHeuristicReason },
      { name: "Tezgah altı", description: "Evye / fırın çevresi", reason: tr.componentSuggestionHeuristicReason },
      { name: "Kapak", description: "Ön kapaklar", reason: tr.componentSuggestionHeuristicReason },
      { name: "Tezgah", description: "Tezgah tabla veya destek", reason: tr.componentSuggestionHeuristicReason },
    ];
  }

  if (/masa|çalışma/.test(haystack)) {
    return [
      { name: "Tabla", description: "Üst çalışma yüzeyi", reason: tr.componentSuggestionHeuristicReason },
      { name: "Ayak", description: "Taşıyıcı ayak veya bacak", reason: tr.componentSuggestionHeuristicReason },
      { name: "Kenar bant", description: "Görünür kenar işlemleri", reason: tr.componentSuggestionHeuristicReason },
      { name: "Çekmece", description: "Alt çekmece modülü", reason: tr.componentSuggestionHeuristicReason },
    ];
  }

  if (/raf|kitaplık|vitrin/.test(haystack)) {
    return [
      { name: "Yan dikme", description: "Sol/sağ taşıyıcı", reason: tr.componentSuggestionHeuristicReason },
      { name: "Raf tabla", description: "Yatay raf panelleri", reason: tr.componentSuggestionHeuristicReason },
      { name: "Arka panel", description: "Arka kaplama", reason: tr.componentSuggestionHeuristicReason },
      { name: "Üst tabla", description: "Üst bağlantı", reason: tr.componentSuggestionHeuristicReason },
      { name: "Alt tabla", description: "Alt bağlantı", reason: tr.componentSuggestionHeuristicReason },
    ];
  }

  if (/tv|ünite|sehpa/.test(haystack)) {
    return [
      { name: "Ana gövde", description: "Merkez modül", reason: tr.componentSuggestionHeuristicReason },
      { name: "Kapak", description: "Kapaklı bölmeler", reason: tr.componentSuggestionHeuristicReason },
      { name: "Raf", description: "Açık raf bölmeleri", reason: tr.componentSuggestionHeuristicReason },
      { name: "Arka panel", description: "Duvar tarafı kaplama", reason: tr.componentSuggestionHeuristicReason },
    ];
  }

  if (/kapı|panel|duvar/.test(haystack)) {
    return [
      { name: "Panel", description: "Duvar kaplama paneli", reason: tr.componentSuggestionHeuristicReason },
      { name: "Süpürgelik", description: "Alt süpürgelik profili", reason: tr.componentSuggestionHeuristicReason },
      { name: "Çerçeve", description: "Kenar veya kasa profili", reason: tr.componentSuggestionHeuristicReason },
    ];
  }

  return [
    { name: "Ana gövde", description: "Merkez yapı", reason: tr.componentSuggestionHeuristicReason },
    { name: "Kapak", description: "Ön kapak veya panel", reason: tr.componentSuggestionHeuristicReason },
    { name: "Raf", description: "İç veya açık raf", reason: tr.componentSuggestionHeuristicReason },
    { name: "Aksesuar", description: "Ayak, tutamak, profil", reason: tr.componentSuggestionHeuristicReason },
  ];
}

function buildHeuristicSuggestions(
  context: ComponentSuggestionContext
): ComponentSuggestionResult {
  const items = dedupeSuggestions(pickHeuristicComponents(context), context);

  const intro =
    items.length === 0
      ? tr.componentSuggestionEmptyIntro
      : tr.componentSuggestionHeuristicIntro(context.project.title);

  return { intro, items };
}

function validateLlmComponent(
  component: LlmComponentSuggestionResponse["components"][number]
): boolean {
  return Boolean(component.name?.trim() && component.reason?.trim());
}

async function generateWithLlm(context: ComponentSuggestionContext): Promise<{
  data: ComponentSuggestionResult | null;
  error: string | null;
}> {
  const contextJson = serializeComponentSuggestionContext(context);

  const system = `Sen Lignovia adlı bir CNC atölyesinin planlama asistanısın.
Keşif verisinden (saha notu, ölçü, foto sayısı) proje bileşen listesi öner.
Yanıt Türkçe olmalı; atölye dili kullan (bileşen, parça, modül).

Kurallar:
- Mevcut bileşenlerle aynı veya çok benzer ad önerme
- Saha notları ve ölçüleri dikkate al
- 3-10 arası mantıklı bileşen öner
- Her bileşen için kısa gerekçe (reason) yaz
- description alanı isteğe bağlı; kısa teknik açıklama

JSON şeması: { "intro": string, "components": [{ "name", "description?", "reason" }] }`;

  const user = `Keşif bağlamından bileşen listesi öner:\n${contextJson}`;

  const result = await chatCompletion({ system, user, jsonMode: true });

  if (result.error) {
    return { data: null, error: result.error };
  }

  if (!result.content) {
    return { data: null, error: tr.componentSuggestionGenerateError };
  }

  try {
    const parsed = JSON.parse(result.content) as LlmComponentSuggestionResponse;

    if (!parsed.intro || !Array.isArray(parsed.components)) {
      return { data: null, error: tr.componentSuggestionGenerateError };
    }

    const validComponents = parsed.components.filter(validateLlmComponent);
    const items = dedupeSuggestions(
      validComponents.map((component) => ({
        name: component.name,
        description: component.description ?? null,
        reason: component.reason,
      })),
      context
    );

    if (items.length === 0) {
      return { data: buildHeuristicSuggestions(context), error: null };
    }

    return {
      data: {
        intro: parsed.intro.trim(),
        items,
      },
      error: null,
    };
  } catch {
    return { data: null, error: tr.componentSuggestionGenerateError };
  }
}

export async function generateComponentSuggestions(projectId: string): Promise<{
  data: ComponentSuggestionResult | null;
  error: string | null;
  usedAi: boolean;
}> {
  const contextResult = await collectComponentSuggestionContext(projectId);

  if (contextResult.error || !contextResult.data) {
    return {
      data: null,
      error: contextResult.error ?? tr.componentSuggestionGenerateError,
      usedAi: false,
    };
  }

  const context = contextResult.data;

  if (context.fieldNotes.length === 0 && !context.project.description?.trim()) {
    return {
      data: null,
      error: tr.componentSuggestionNoDiscoveryContext,
      usedAi: false,
    };
  }

  if (isAiConfigured()) {
    const llmResult = await generateWithLlm(context);

    if (llmResult.data) {
      return { data: llmResult.data, error: null, usedAi: true };
    }
  }

  return {
    data: buildHeuristicSuggestions(context),
    error: null,
    usedAi: false,
  };
}
