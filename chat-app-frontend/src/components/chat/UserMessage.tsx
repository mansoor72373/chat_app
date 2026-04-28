import type { Message } from '../../types/chat';

interface Props {
  message: Message;
}

export default function UserMessage({ message }: Props) {
  return (
    <div className="flex justify-end mb-4">
      <div className="flex items-end gap-2.5 max-w-[78%]">
        <div className="bg-gradient-to-br from-indigo-500 to-violet-600 text-white px-4 py-3 rounded-2xl rounded-br-sm shadow-lg shadow-indigo-500/15">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>
        <div className="flex-shrink-0 h-7 w-7 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 border border-white/10 flex items-center justify-center mb-0.5">
          <UserIcon />
        </div>
      </div>
    </div>
  );
}

function UserIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="text-gray-300">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
