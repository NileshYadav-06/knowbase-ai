import { Router } from 'express';
import { getOverview } from '../controllers/dashboard.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/', requireAuth, getOverview);

export default router;
