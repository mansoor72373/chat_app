import { useChat } from '../../hooks/useChat';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleSidebar } from '../../store/slices/uiSlice';

export default function ChatWindow() {
  const { messages, isStreaming, submit, stop } = useChat();
  const dispatch = useAppDispatch();
  const sidebarOpen = useAppSelector((s) => s.ui.sidebarOpen);
  const activeThreadId = useAppSelector((s) => s.ui.activeThreadId);
  const threads = useAppSelector((s) => s.threads.items);
  const activeThread = threads.find((t) => t.id === activeThreadId);

  const title = activeThread?.title ?? (activeThreadId ? `Conversation ${activeThreadId}` : 'New Conversation');

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Topbar */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-white/5 bg-gray-950/80 backdrop-blur-sm">
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all hover:border-white/20"
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          <MenuIcon />
        </button>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-200 truncate">{title}</p>
        </div>

        {isStreaming && (
          <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-3 py-1">
            <span className="flex gap-0.5">
              {[0, 150, 300].map((d) => (
                <span
                  key={d}
                  className="h-1 w-1 rounded-full bg-indigo-400 animate-bounce"
                  style={{ animationDelay: `${d}ms` }}
                />
              ))}
            </span>
            <span className="text-xs text-indigo-300 font-medium">Generating</span>
          </div>
        )}
      </header>

      <MessageList messages={messages} />
      <MessageInput onSubmit={submit} onStop={stop} isStreaming={isStreaming} />
    </div>
  );
}

function MenuIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="text-gray-400">
      <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
