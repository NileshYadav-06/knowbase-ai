import { env } from '../config/env.js';
import { isGeminiConfigured } from '../services/ai/gemini.js';
import { getAiStatus } from '../services/status.service.js';

// GET /api/settings/ai
// Tells the browser which AI writes the answers, so it can show an honest
// notice. The API key itself is never sent.
export function getAiSettings(req, res) {
  const usesGemini = req.user.cloudAiEnabled && isGeminiConfigured();

  res.json({
    provider: usesGemini ? 'gemini' : 'ollama',
    model: usesGemini ? env.geminiModel : env.chatModel,
    // Without a key on the server, the user has nothing to choose
    isGeminiConfigured: isGeminiConfigured(),
  });
}

// GET /api/settings/ai/status
// Really asks Ollama and Gemini whether they are working.
export async function checkAi(req, res) {
  res.json(await getAiStatus());
}
