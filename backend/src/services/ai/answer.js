import { env } from '../../config/env.js';
import { askGemini, isGeminiConfigured } from './gemini.js';
import { askOllama } from './ollama.js';

// Gets an answer from Gemini, or from the local AI if that is not possible.
// allowCloud is the user's own choice: false means nothing leaves this computer.
export async function generateAnswer(prompt, allowCloud) {
  if (allowCloud && isGeminiConfigured()) {
    try {
      const text = await askGemini(prompt);
      return { text, provider: 'gemini', model: env.geminiModel };
    } catch (err) {
      if (err.isOurMistake) {
        // Switching to Ollama would hide a bug in our code
        throw err;
      }
      // For example: free limit reached, Google too busy, or no internet
      console.warn('[answer] Using the local AI instead of Gemini:', err.message);
    }
  }

  const text = await askOllama(prompt);
  return { text, provider: 'ollama', model: env.chatModel };
}
