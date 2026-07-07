import { chatCompletion, isAiConfigured } from "@/lib/ai/client";
import {
  collectStepSuggestionContext,
  serializeStepSuggestionContext,
  type StepSuggestionContext,
} from "@/lib/ai/step-suggestion-context";
import type {
  LlmStepSuggestionResponse,
  StepSuggestionItem,
  StepSuggestionResult,
} from "@/lib/ai/types";
import { tr } from "@/lib/i18n/tr";
import {
  getDefaultProductionStepTemplate,
  getProductionStepTemplate,
  PRODUCTION_STEP_TEMPLATES,
} from "@/lib/production-step-templates";

const MAX_SUGGESTIONS = 10;

function createItemId(): string {
  return crypto.randomUUID();
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function existingStepNames(context: StepSuggestionContext): Set<string> {
  return new Set(context.existingSteps.map((step) => normalizeName(step.name)));
}

function dedupeSuggestions(
  items: { name: string; notes: string | null; reason: string }[],
  context: StepSuggestionContext
): StepSuggestionItem[] {
  const existing = existingStepNames(context);
  const seen = new Set<string>();
  const result: StepSuggestionItem[] = [];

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
      notes: item.notes?.trim() || null,
      reason: item.reason.trim() || tr.stepSuggestionDefaultReason,
    });

    if (result.length >= MAX_SUGGESTIONS) {
      break;
    }
  }

  return result;
}

function pickHeuristicTemplate(context: StepSuggestionContext) {
  const haystack = [
    context.component.name,
    context.component.description ?? "",
    context.project.title,
    context.project.description ?? "",
  ]
    .join(" ")
    .toLowerCase();

  if (/raf|dolap|kitaplık|gardrop/.test(haystack)) {
    return getProductionStepTemplate("raf_sistemi");
  }

  if (/metal|demir|çelik|krom/.test(haystack)) {
    return getProductionStepTemplate("metal_ahsap");
  }

  if (/mobilya|masa|sehpa|tv ünitesi/.test(haystack)) {
    return getProductionStepTemplate("mobilya_genel");
  }

  return getDefaultProductionStepTemplate();
}

function buildHeuristicSuggestions(context: StepSuggestionContext): StepSuggestionResult {
  const template = pickHeuristicTemplate(context) ?? getDefaultProductionStepTemplate();

  const items = dedupeSuggestions(
    template.steps.map((step) => ({
      name: step.name,
      notes: step.notes ?? null,
      reason: tr.stepSuggestionHeuristicReason(template.name),
    })),
    context
  );

  const intro =
    items.length === 0
      ? tr.stepSuggestionEmptyIntro
      : tr.stepSuggestionHeuristicIntro(context.component.name, template.name);

  return { intro, items };
}

function validateLlmStep(step: LlmStepSuggestionResponse["steps"][number]): boolean {
  return Boolean(step.name?.trim() && step.reason?.trim());
}

async function generateWithLlm(context: StepSuggestionContext): Promise<{
  data: StepSuggestionResult | null;
  error: string | null;
}> {
  const contextJson = serializeStepSuggestionContext(context);
  const templateExamples = PRODUCTION_STEP_TEMPLATES.map(
    (t) => `${t.name}: ${t.steps.map((s) => s.name).join(" → ")}`
  ).join("\n");

  const system = `Sen Lignovia adlı bir CNC atölyesinin üretim planlama asistanısın.
Verilen proje ve bileşen bağlamından atölye işi listesi öner.
Yanıt Türkçe olmalı; atölye dili kullan (bileşen, atölye işi, dış tedarik).

Kurallar:
- Mevcut atölye işleriyle aynı veya çok benzer ad önerme
- Dış tedarik ve malzeme listesini dikkate al
- 4-10 arası mantıklı sıralı adım öner
- Her adım için kısa gerekçe (reason) yaz
- notes alanı isteğe bağlı; kısa operasyon notu
- Referans şablonlar (esinlen, körü körüne kopyalama):
${templateExamples}

JSON şeması: { "intro": string, "steps": [{ "name", "notes?", "reason" }] }`;

  const user = `Bileşen için atölye işi önerisi üret:\n${contextJson}`;

  const result = await chatCompletion({ system, user, jsonMode: true });

  if (result.error) {
    return { data: null, error: result.error };
  }

  if (!result.content) {
    return { data: null, error: tr.stepSuggestionGenerateError };
  }

  try {
    const parsed = JSON.parse(result.content) as LlmStepSuggestionResponse;

    if (!parsed.intro || !Array.isArray(parsed.steps)) {
      return { data: null, error: tr.stepSuggestionGenerateError };
    }

    const validSteps = parsed.steps.filter(validateLlmStep);
    const items = dedupeSuggestions(
      validSteps.map((step) => ({
        name: step.name,
        notes: step.notes ?? null,
        reason: step.reason,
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
    return { data: null, error: tr.stepSuggestionGenerateError };
  }
}

export async function generateStepSuggestions(
  projectId: string,
  projectItemId: string
): Promise<{
  data: StepSuggestionResult | null;
  error: string | null;
  usedAi: boolean;
}> {
  const contextResult = await collectStepSuggestionContext(projectId, projectItemId);

  if (contextResult.error || !contextResult.data) {
    return {
      data: null,
      error: contextResult.error ?? tr.stepSuggestionGenerateError,
      usedAi: false,
    };
  }

  const context = contextResult.data;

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
