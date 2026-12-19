// Asks Google Gemini for an answer. Free plan: limited number of requests.
import { env } from '../../config/env.js';
import { geminiInstructions } from '../../prompts/rag.prompt.js';

// Usually answers in about a second. When Google is very busy
// it is better to switch to the local AI than to keep waiting.
const TIMEOUT_MS = 20_000;

export function isGeminiConfigured() {
  return env.geminiApiKey !== '';
}

// Returns the answer as text, or throws an error that explains what went wrong.
export async function askGemini({ messages }) {
  const response = await fetch(`${env.geminiUrl}/v1beta/models/${env.geminiModel}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // In a header, not in the address, because addresses end up in log files
      'x-goog-api-key': env.geminiApiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: geminiInstructions }] },
      contents: messages.map((message) => ({
        role: message.role === 'user' ? 'user' : 'model',
        parts: [{ text: message.text }],
      })),
      generationConfig: {
        maxOutputTokens: env.maxAnswerTokens,
        // Long "thinking" costs tokens and is not needed to quote a source
        thinkingConfig: { thinkingLevel: env.geminiThinking },
      },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new GeminiError(response.status, data?.error);
  }

  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const text = parts.map((part) => part.text ?? '').join('').trim();
  if (!text) {
    // Happens when Gemini's safety filter stops the answer
    throw new GeminiError(response.status, { status: 'EMPTY_ANSWER' });
  }
  return text;
}

export class GeminiError extends Error {
  constructor(status, details) {
    // Google's full message is left out, because it can contain parts of the request
    super(`Gemini error ${status} ${details?.status ?? ''}`);
    const isWrongKey = details?.details?.some((detail) => detail.reason === 'API_KEY_INVALID');
    // 400 means that our own request is wrong. That is a bug in our code.
    this.isOurMistake = status === 400 && !isWrongKey;
  }
}
