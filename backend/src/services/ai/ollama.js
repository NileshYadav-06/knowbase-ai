// Asks the AI model on this computer for an answer. Free, private and without limits.
import { env } from '../../config/env.js';
import { AppError } from '../../lib/errors.js';
import { NOT_FOUND, ollamaInstructions } from '../../prompts/rag.prompt.js';

// The first answer is slow, because the model has to be loaded first
const TIMEOUT_MS = 150_000;

// labels: the labels of the sources in the question, e.g. ['S1', 'S2']
export async function askOllama({ messages, labels }) {
  let response;
  try {
    response = await fetch(`${env.ollamaUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: env.chatModel,
        stream: false,
        // Ollama makes sure that the reply has exactly this form,
        // and that only labels from our list can appear in it
        format: {
          type: 'object',
          properties: {
            answer: { type: 'string' },
            sources: { type: 'array', items: { type: 'string', enum: labels } },
          },
          required: ['answer', 'sources'],
        },
        messages: [
          { role: 'system', content: ollamaInstructions },
          ...messages.map((message) => ({ role: message.role, content: message.text })),
        ],
        options: {
          // How much text the model can see at once. With the smaller default
          // value, Ollama would cut off our sources without telling us.
          num_ctx: 8192,
          num_predict: env.maxAnswerTokens,
          // Low = stick to the facts, high = be creative
          temperature: 0.1,
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    console.error('[ollama] No answer:', err.cause?.code || err.name);
    throw new AppError(503, 'AI_UNAVAILABLE', 'No AI is available right now. Start Ollama and try again.');
  }

  if (response.status === 404) {
    throw new AppError(
      503,
      'MODEL_MISSING',
      `The AI model "${env.chatModel}" is not installed. Run "ollama pull ${env.chatModel}" and try again.`,
    );
  }

  const data = await response.json().catch(() => null);
  const form = readForm(data?.message?.content);
  if (!response.ok || !form) {
    console.error('[ollama] Unusable answer, status', response.status);
    throw new AppError(502, 'AI_FAILED', 'The local AI could not write an answer. Please try again.');
  }

  if (!form.answer.trim() || form.sources.length === 0) {
    return NOT_FOUND;
  }
  // Put the labels behind the answer, so it looks the same as one from Gemini
  const uniqueLabels = [...new Set(form.sources)];
  return `${form.answer.trim()} ${uniqueLabels.map((label) => `[${label}]`).join('')}`;
}

// Returns null if the reply is not complete, for example because it got too long
function readForm(content) {
  try {
    const form = JSON.parse(content);
    return typeof form.answer === 'string' && Array.isArray(form.sources) ? form : null;
  } catch {
    return null;
  }
}
