import { env } from '../config/env.js';
import { isGeminiConfigured } from '../services/ai/gemini.js';

// GET /api/settings/ai
// Tells the browser which AI writes the answers, so it can show an honest
// notice. The API key itself is never sent.
export function getAiSettings(req, res) {
  const usesGemini = req.user.cloudAiEnabled && isGeminiConfigured();

  res.json({
    provider: usesGemini ? 'gemini' : 'ollama',
    model: usesGemini ? env.geminiModel : env.chatModel,
  });
}
