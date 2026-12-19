import { Router } from 'express';
import { remove, update, updatePassword } from '../controllers/user.controller.js';
import { passwordCheckLimiter } from '../middleware/rateLimits.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { changePasswordSchema, deleteAccountSchema, updateProfileSchema } from '../schemas/user.schemas.js';

const router = Router();

router.use(requireAuth);

// "me" is always the logged-in user. There is no route with a user id,
// so nobody can even try to change someone else's account.
router.patch('/me', validateBody(updateProfileSchema), update);
router.post('/me/password', passwordCheckLimiter, validateBody(changePasswordSchema), updatePassword);
router.delete('/me', passwordCheckLimiter, validateBody(deleteAccountSchema), remove);

export default router;
