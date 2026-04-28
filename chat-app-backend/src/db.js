// In-memory store — replace with a real DB when needed
const threads = new Map();   // threadId -> { id, title, createdAt }
const chats = new Map();     // chatId   -> chat record
const chatsByKuid = new Map(); // kuid   -> chatId
const documents = new Map(); // fileId  -> document record

let nextThreadId = 1;
let nextChatId = 1;

export function createThread(title) {
  const id = nextThreadId++;
  const thread = { id, title, createdAt: new Date().toISOString() };
  threads.set(id, thread);
  return thread;
}

export function getThread(id) {
  return threads.get(id) ?? null;
}

export function listThreads() {
  return [...threads.values()].sort((a, b) => b.id - a.id);
}

export function deleteThread(id) {
  threads.delete(id);
}

export function createChat({ threadId, question, kuid }) {
  const id = nextChatId++;
  const record = {
    id,
    kuid,
    threadId,
    status: 0,          // 0=pending
    question,
    answer: null,
    search_status: null,
    file_status: null,
    createdAt: new Date().toISOString(),
  };
  chats.set(id, record);
  chatsByKuid.set(kuid, id);
  return record;
}

export function getChatByKuid(kuid) {
  const id = chatsByKuid.get(kuid);
  return id !== undefined ? chats.get(id) ?? null : null;
}

export function getChatById(id) {
  return chats.get(id) ?? null;
}

export function updateChat(id, fields) {
  const record = chats.get(id);
  if (!record) return null;
  Object.assign(record, fields);
  return record;
}

export function listChatsByThread(threadId) {
  return [...chats.values()]
    .filter((c) => c.threadId === threadId)
    .sort((a, b) => a.id - b.id);
}

export function storeDocument({ fileId, originalName, filePath, text }) {
  const doc = { fileId, originalName, filePath, text, createdAt: new Date().toISOString() };
  documents.set(fileId, doc);
  return doc;
}

export function getDocument(fileId) {
  return documents.get(fileId) ?? null;
}

export function deleteChatsForThread(threadId) {
  for (const [id, chat] of chats.entries()) {
    if (chat.threadId === threadId) {
      chatsByKuid.delete(chat.kuid);
      chats.delete(id);
    }
  }
}
