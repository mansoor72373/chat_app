import Groq from 'groq-sdk';

let _groq = null;
const getGroq = () => {
  if (!_groq) _groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return _groq;
};

export function buildMessages(question, chatHistory = [], docContext = null) {
  const systemContent = docContext
    ? `You are a helpful assistant. The user has uploaded a document named "${docContext.name}". Use the following document content to answer questions:\n\n${docContext.text.slice(0, 12000)}`
    : 'You are a helpful assistant.';

  return [
    { role: 'system', content: systemContent },
    ...chatHistory.map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
    { role: 'user', content: question },
  ];
}

export async function streamAnswer(question, chatHistory = [], docContext = null, onChunk, signal) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: buildMessages(question, chatHistory, docContext),
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq API error ${response.status}: ${err}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === 'data: [DONE]') continue;
      if (!trimmed.startsWith('data: ')) continue;
      try {
        const json = JSON.parse(trimmed.slice(6));
        const text = json.choices?.[0]?.delta?.content ?? '';
        if (text) {
          if (signal?.aborted) { reader.cancel(); return; }
          onChunk(text);
        }
      } catch { /* skip malformed */ }
    }
  }
}
