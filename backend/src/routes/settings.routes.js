import { Router } from 'express';
import { getAiSettings } from '../controllers/settings.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);
router.get('/ai', getAiSettings);

export default router;
