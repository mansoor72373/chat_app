import { Router } from 'express';
import {
  listThreads,
  deleteThread,
  deleteChatsForThread,
  listChatsByThread,
} from '../db.js';

const router = Router();

// GET /api/threads
router.get('/threads', (_req, res) => {
  res.json({ data: listThreads() });
});

// DELETE /api/thread
router.delete('/thread', (req, res) => {
  const { threadId } = req.body;
  if (!threadId) return res.status(400).json({ message: 'threadId required' });
  deleteChatsForThread(threadId);
  deleteThread(threadId);
  res.json({ message: 'deleted' });
});

// DELETE /api/chat-history  (bulk delete by threadIds)
router.delete('/chat-history', (req, res) => {
  const { threadIds } = req.body;
  if (!Array.isArray(threadIds)) return res.status(400).json({ message: 'threadIds array required' });
  threadIds.forEach((id) => {
    deleteChatsForThread(id);
    deleteThread(id);
  });
  res.json({ message: 'deleted' });
});

// GET /api/thead/recent-chat?threadId=X
router.get('/thead/recent-chat', (req, res) => {
  const threadId = Number(req.query.threadId);
  if (!threadId) return res.status(400).json({ message: 'threadId required' });
  res.json({ data: listChatsByThread(threadId) });
});

export default router;
