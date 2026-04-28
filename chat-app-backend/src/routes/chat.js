import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  createThread,
  getThread,
  createChat,
  getChatByKuid,
  getChatById,
  updateChat,
  listChatsByThread,
  getDocument,
} from '../db.js';
import { streamAnswer } from '../gemini.js';

const router = Router();

// POST /api/user/query — returns immediately with status:1, generates in background
router.post('/user/query', async (req, res) => {
  const { query, threadId, chat_history = [], file_id } = req.body;

  if (!query?.trim()) {
    return res.status(400).json({ message: 'query is required' });
  }

  let thread;
  if (threadId) {
    thread = getThread(Number(threadId));
    if (!thread) return res.status(404).json({ message: 'Thread not found' });
  } else {
    thread = createThread(query.slice(0, 60));
  }

  const kuid = uuidv4();
  const chat = createChat({ threadId: thread.id, question: query, kuid });

  // Respond immediately with status 1 (processing)
  res.json({
    data: {
      id: chat.id,
      kuid: chat.kuid,
      threadId: thread.id,
      status: 1,
    },
  });

  // Resolve document context
  let docContext = null;
  if (file_id) {
    const doc = getDocument(file_id);
    if (doc) docContext = { text: doc.text, name: doc.originalName };
  }

  // Generate in background with chunked status updates
  generateInBackground(chat.id, query, chat_history, docContext);
});

async function generateInBackground(chatId, query, chatHistory, docContext) {
  let accumulated = '';
  let midSent = false;

  try {
    await streamAnswer(query, chatHistory, docContext, (chunk) => {
      accumulated += chunk;

      // Send status:2 with partial answer on first chunk
      if (!midSent) {
        midSent = true;
        updateChat(chatId, {
          status: 2,
          answer: JSON.stringify({ answer: accumulated, partial: true }),
        });
      }
    });

    // Full response done → status:3
    updateChat(chatId, {
      status: 3,
      answer: JSON.stringify({ answer: accumulated, partial: false }),
    });
  } catch (err) {
    console.error('Generation error:', err.message);
    updateChat(chatId, { status: 5, answer: null });
  }
}

// GET /api/chat-by-kuid/:kuid — polling endpoint
router.get('/chat-by-kuid/:kuid', (req, res) => {
  const chat = getChatByKuid(req.params.kuid);
  if (!chat) return res.status(404).json({ message: 'Not found' });
  res.json({ data: chat });
});

// GET /api/chat/:threadId
router.get('/chat/:threadId', (req, res) => {
  const chats = listChatsByThread(Number(req.params.threadId));
  const latest = chats[chats.length - 1] ?? null;
  if (!latest) return res.status(404).json({ message: 'Not found' });
  res.json({ data: latest });
});

// DELETE /api/stop-chat/:chatId
router.delete('/stop-chat/:chatId', (req, res) => {
  const chat = getChatById(Number(req.params.chatId));
  if (chat && chat.status < 3) updateChat(chat.id, { status: 5 });
  res.json({ message: 'stopped' });
});

export default router;
