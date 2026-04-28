import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchThreads, deleteThread } from '../../store/slices/threadsSlice';
import { setActiveThread } from '../../store/slices/uiSlice';
import { clearMessages } from '../../store/slices/chatSlice';

export default function ThreadSidebar() {
  const dispatch = useAppDispatch();
  const { items, loading, fetched } = useAppSelector((s) => s.threads);
  const activeThreadId = useAppSelector((s) => s.ui.activeThreadId);

  useEffect(() => {
    dispatch(fetchThreads());
  }, [dispatch]);

  const handleNewChat = () => {
    dispatch(setActiveThread(null));
    dispatch(clearMessages());
  };

  const handleSelect = (id: number) => {
    dispatch(setActiveThread(id));
    dispatch(clearMessages());
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    dispatch(deleteThread(id));
    if (activeThreadId === id) {
      dispatch(setActiveThread(null));
      dispatch(clearMessages());
    }
  };

  return (
    <aside className="flex flex-col h-full w-64 bg-gray-950 border-r border-white/5">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <SparkleIcon />
          </div>
          <span className="font-semibold text-gray-100 text-sm tracking-tight">AI Assistant</span>
        </div>
        <button
          onClick={handleNewChat}
          className="h-7 w-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all hover:border-white/20"
          title="New chat"
        >
          <PlusIcon />
        </button>
      </div>

      {/* Section label */}
      <div className="px-4 pt-4 pb-1">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-600">Conversations</span>
      </div>

      {/* Thread list */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-1">
        {loading ? (
          <div className="flex flex-col gap-1.5 px-2 py-2">
            {[80, 60, 72, 50].map((w) => (
              <div key={w} className="h-8 rounded-lg bg-white/5 animate-pulse" style={{ width: `${w}%` }} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="px-3 py-6 text-center">
            <div className="text-2xl mb-2">💬</div>
            <p className="text-xs text-gray-600">No conversations yet</p>
            <p className="text-xs text-gray-700 mt-0.5">Start a new chat above</p>
          </div>
        ) : (
          items.map((thread) => {
            const isActive = activeThreadId === thread.id;
            return (
              <button
                key={thread.id}
                onClick={() => handleSelect(thread.id)}
                className={`group w-full flex items-center justify-between px-3 py-2 rounded-lg mb-0.5 text-left text-sm transition-all ${
                  isActive
                    ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/20'
                    : 'text-gray-500 hover:bg-white/5 hover:text-gray-300 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ChatBubbleIcon active={isActive} />
                  <span className="truncate text-xs font-medium">
                    {thread.title ?? `Conversation ${thread.id}`}
                  </span>
                </div>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => handleDelete(e, thread.id)}
                  onKeyDown={(e) => e.key === 'Enter' && handleDelete(e as unknown as React.MouseEvent, thread.id)}
                  className="opacity-0 group-hover:opacity-100 flex-shrink-0 ml-1 p-0.5 rounded hover:text-red-400 transition-all"
                  aria-label="Delete thread"
                >
                  <TrashIcon />
                </span>
              </button>
            );
          })
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
          <span className="text-[10px] text-gray-600">Connected</span>
        </div>
      </div>
    </aside>
  );
}

function SparkleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-white">
      <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="text-gray-400">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ChatBubbleIcon({ active }: { active: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className={active ? 'text-indigo-400' : 'text-gray-600'}>
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-current">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
