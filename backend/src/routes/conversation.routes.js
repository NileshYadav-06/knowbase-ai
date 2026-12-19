import { Router } from 'express';
import { ask, create, getOne, list, remove, rename } from '../controllers/conversation.controller.js';
import { aiLimiter } from '../middleware/rateLimits.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import {
  askQuestionSchema,
  createConversationSchema,
  listConversationsSchema,
  renameConversationSchema,
} from '../schemas/conversation.schemas.js';
import { idSchema } from '../schemas/document.schemas.js';
import { conversationNotFound } from '../services/conversation.service.js';

const router = Router();

// Every route below needs a logged-in user
router.use(requireAuth);

// An id in the wrong format can't belong to a conversation
router.param('id', (req, res, next, id) => {
  if (!idSchema.safeParse(id).success) {
    throw conversationNotFound();
  }
  next();
});

router.get('/', validateQuery(listConversationsSchema), list);
router.post('/', validateBody(createConversationSchema), create);
router.get('/:id', getOne);
router.patch('/:id', validateBody(renameConversationSchema), rename);
router.delete('/:id', remove);
router.post('/:id/messages', aiLimiter, validateBody(askQuestionSchema), ask);

export default router;
