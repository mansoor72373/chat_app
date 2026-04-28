import { useEffect, useRef } from 'react';
import type { Message } from '../../types/chat';
import UserMessage from './UserMessage';
import AssistantMessage from './AssistantMessage';

interface Props {
  messages: Message[];
}

export default function MessageList({ messages }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-8 px-4 select-none">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-500/25">
              <SparkleIcon />
            </div>
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 opacity-20 blur-md -z-10" />
          </div>
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-100 mb-1">How can I help you?</h2>
            <p className="text-sm text-gray-500">Ask me anything — I'm here to assist.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 max-w-lg w-full">
          {SUGGESTIONS.map((s) => (
            <div
              key={s.label}
              className="p-3 rounded-xl bg-white/3 border border-white/8 hover:bg-white/6 hover:border-white/15 transition-all cursor-default"
            >
              <div className="text-base mb-1">{s.icon}</div>
              <p className="text-xs font-medium text-gray-300">{s.label}</p>
              <p className="text-xs text-gray-600 mt-0.5">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6">
      <div className="max-w-2xl mx-auto space-y-1">
        {messages.map((msg) =>
          msg.role === 'user' ? (
            <UserMessage key={msg.id} message={msg} />
          ) : (
            <AssistantMessage key={msg.id} message={msg} />
          )
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

const SUGGESTIONS = [
  { icon: '✍️', label: 'Write & Edit', desc: 'Drafts, emails, summaries' },
  { icon: '💡', label: 'Brainstorm', desc: 'Ideas and creative thinking' },
  { icon: '🔍', label: 'Research', desc: 'Explain complex topics' },
  { icon: '⚙️', label: 'Code', desc: 'Debug, review, generate' },
];

function SparkleIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-white">
      <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="currentColor" fillOpacity="0.15" />
    </svg>
  );
}
