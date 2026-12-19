import { Router } from 'express';
import { accounts, overview, status } from '../controllers/admin.controller.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateQuery } from '../middleware/validate.js';
import { pageSchema } from '../schemas/admin.schemas.js';

const router = Router();

// Both checks protect every route below. The admin can only look,
// so there are no routes here that change or delete anything.
router.use(requireAuth, requireAdmin);

router.get('/status', status);
router.get('/overview', overview);
router.get('/accounts', validateQuery(pageSchema), accounts);

export default router;
