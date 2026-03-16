import { env } from "@/lib/env";

const DISCLAIMER =
  "Human-in-the-loop disclaimer: This AI explanation is advisory only. A qualified security analyst must review and approve any remediation action.";

export async function generateGeminiSummary(prompt: string): Promise<string> {
  if (!env.GEMINI_API_KEY) {
    return `${prompt}\n\n${DISCLAIMER}`;
  }

  const endpoint =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent";

  const response = await fetch(`${endpoint}?key=${env.GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: `${prompt}\n\nReturn concise security guidance.` }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 300,
      },
    }),
  });

  if (!response.ok) {
    return `Unable to reach Gemini currently. ${DISCLAIMER}`;
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const text =
    data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ??
    "No AI explanation available.";

  return `${text}\n\n${DISCLAIMER}`;
}
