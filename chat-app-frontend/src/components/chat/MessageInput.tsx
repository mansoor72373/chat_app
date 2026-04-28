import { useState, useRef, type KeyboardEvent } from 'react';

interface Props {
  onSubmit: (query: string, file?: File | null) => void;
  onStop: () => void;
  isStreaming: boolean;
}

export default function MessageInput({ onSubmit, onStop, isStreaming }: Props) {
  const [value, setValue] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if ((!trimmed && !file) || isStreaming) return;
    onSubmit(trimmed || 'Summarize this document', file);
    setValue('');
    setFile(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
    e.target.value = '';
  };

  const canSubmit = (value.trim().length > 0 || file !== null) && !isStreaming;

  return (
    <div className="border-t border-white/5 bg-gray-950 px-4 pb-4 pt-3">
      <div className="max-w-2xl mx-auto">
        {file && (
          <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
            <FileIcon />
            <span className="flex-1 truncate">{file.name}</span>
            <button onClick={() => setFile(null)} className="text-indigo-400 hover:text-white transition-colors">✕</button>
          </div>
        )}
        <div className={`relative flex items-end gap-2 rounded-2xl border bg-gray-900 px-4 py-3 transition-all ${
          value || file ? 'border-indigo-500/40 shadow-lg shadow-indigo-500/5' : 'border-white/8 hover:border-white/15'
        }`}>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isStreaming}
            className="flex-shrink-0 h-8 w-8 rounded-xl flex items-center justify-center text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-all disabled:opacity-40"
            aria-label="Upload document"
            title="Upload PDF, DOCX or TXT"
          >
            <AttachIcon />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.docx,.doc"
            className="hidden"
            onChange={handleFileChange}
          />
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onInput={handleInput}
            placeholder="Message…"
            rows={1}
            className="flex-1 resize-none bg-transparent text-sm text-gray-100 placeholder-gray-600 outline-none leading-relaxed max-h-[200px] scrollbar-thin py-0.5"
          />
          {isStreaming ? (
            <button
              onClick={onStop}
              className="flex-shrink-0 h-8 w-8 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 flex items-center justify-center transition-all"
              aria-label="Stop"
            >
              <StopIcon />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className={`flex-shrink-0 h-8 w-8 rounded-xl flex items-center justify-center transition-all ${
                canSubmit
                  ? 'bg-indigo-500 hover:bg-indigo-400 shadow-md shadow-indigo-500/20'
                  : 'bg-white/5 opacity-40 cursor-not-allowed'
              }`}
              aria-label="Send"
            >
              <SendIcon />
            </button>
          )}
        </div>
        <p className="text-center text-[10px] text-gray-700 mt-2">
          Enter to send &middot; Shift+Enter for new line &middot; Attach PDF, DOCX or TXT
        </p>
      </div>
    </div>
  );
}

function SendIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="text-white">
      <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-red-400">
      <rect x="5" y="5" width="14" height="14" rx="2" />
    </svg>
  );
}

function AttachIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}
