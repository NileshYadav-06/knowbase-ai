import { Router } from 'express';
import { checkAi, getAiSettings } from '../controllers/settings.controller.js';
import { statusLimiter } from '../middleware/rateLimits.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);
router.get('/ai', getAiSettings);
router.get('/ai/status', statusLimiter, checkAi);

export default router;
