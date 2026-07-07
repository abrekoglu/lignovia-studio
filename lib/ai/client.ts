const DEFAULT_MODEL = "gpt-4o-mini";
const DEFAULT_BASE_URL = "https://api.openai.com/v1";

type ChatCompletionOptions = {
  system: string;
  user: string;
  jsonMode?: boolean;
};

type ChatCompletionResult = {
  content: string | null;
  error: string | null;
};

function getApiKey(): string | null {
  const key = process.env.OPENAI_API_KEY?.trim();
  return key || null;
}

export function isAiConfigured(): boolean {
  return Boolean(getApiKey());
}

export async function chatCompletion(
  options: ChatCompletionOptions
): Promise<ChatCompletionResult> {
  const apiKey = getApiKey();

  if (!apiKey) {
    return { content: null, error: "OPENAI_API_KEY tanımlı değil." };
  }

  const baseUrl = process.env.OPENAI_BASE_URL?.trim() || DEFAULT_BASE_URL;
  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        response_format: options.jsonMode ? { type: "json_object" } : undefined,
        messages: [
          { role: "system", content: options.system },
          { role: "user", content: options.user },
        ],
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      return {
        content: null,
        error: `AI isteği başarısız (${response.status}): ${body.slice(0, 200)}`,
      };
    }

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string | null } }[];
    };

    return {
      content: payload.choices?.[0]?.message?.content ?? null,
      error: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return { content: null, error: message };
  }
}
