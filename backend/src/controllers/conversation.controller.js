import { askQuestion } from '../services/chat.service.js';
import {
  createConversation,
  deleteConversation,
  getConversation,
  listConversations,
  renameConversation,
} from '../services/conversation.service.js';

// POST /api/conversations
export async function create(req, res) {
  const conversation = await createConversation(req.user.id, req.body);
  res.status(201).json({ conversation });
}

// GET /api/conversations
export async function list(req, res) {
  res.json(await listConversations(req.user.id, req.filters));
}

// GET /api/conversations/:id
export async function getOne(req, res) {
  const conversation = await getConversation(req.user.id, req.params.id);
  res.json({ conversation });
}

// PATCH /api/conversations/:id
export async function rename(req, res) {
  const conversation = await renameConversation(req.user.id, req.params.id, req.body.title);
  res.json({ conversation });
}

// DELETE /api/conversations/:id
export async function remove(req, res) {
  await deleteConversation(req.user.id, req.params.id);
  res.status(204).end();
}

// POST /api/conversations/:id/messages
// Sends back the saved question and its answer.
export async function ask(req, res) {
  const { question, answer } = await askQuestion(req.user, req.params.id, req.body.content);
  res.status(201).json({ question, answer });
}
