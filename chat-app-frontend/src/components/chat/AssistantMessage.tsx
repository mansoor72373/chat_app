import ReactMarkdown from 'react-markdown';
import type { Message } from '../../types/chat';
import { useTypewriter } from '../../hooks/useTypewriter';

interface Props {
  message: Message;
}

function TypingIndicator() {
  return (
    <span className="inline-flex items-center gap-1 py-1">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="h-1.5 w-1.5 rounded-full bg-gray-500 animate-bounce"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

function AssistantAvatar() {
  return (
    <div className="flex-shrink-0 h-7 w-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md shadow-indigo-500/20 mt-1">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="text-white">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="currentColor" fillOpacity="0.3" />
      </svg>
    </div>
  );
}

export default function AssistantMessage({ message }: Props) {
  const displayed = useTypewriter(
    message.status === 'done' || message.status === 'streaming' ? message.content : '',
    2
  );

  if (message.status === 'pending') {
    return (
      <div className="flex items-start gap-2.5 mb-6">
        <AssistantAvatar />
        <div className="bg-gray-900 border border-white/8 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
          <TypingIndicator />
        </div>
      </div>
    );
  }

  if (message.status === 'error') {
    return (
      <div className="flex items-start gap-2.5 mb-6">
        <AssistantAvatar />
        <div className="max-w-[80%] bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-2xl rounded-tl-sm">
          <div className="flex items-center gap-2">
            <span className="text-red-400 text-sm">⚠</span>
            <p className="text-sm text-red-400">{message.content}</p>
          </div>
        </div>
      </div>
    );
  }

  const isStreaming = message.status === 'streaming';

  return (
    <div className="flex items-start gap-2.5 mb-6">
      <AssistantAvatar />
      <div className="max-w-[80%] bg-gray-900 border border-white/8 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
        <div className="prose prose-invert prose-sm max-w-none
          prose-p:text-gray-200 prose-p:leading-relaxed prose-p:my-2
          prose-headings:text-gray-100 prose-headings:font-semibold
          prose-h1:text-base prose-h2:text-sm prose-h3:text-sm
          prose-strong:text-gray-100 prose-strong:font-semibold
          prose-em:text-gray-300
          prose-ul:text-gray-200 prose-ul:my-2 prose-ul:pl-4
          prose-ol:text-gray-200 prose-ol:my-2 prose-ol:pl-4
          prose-li:my-1 prose-li:leading-relaxed
          prose-code:text-indigo-300 prose-code:bg-indigo-500/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:font-mono
          prose-pre:bg-gray-800 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl prose-pre:p-4 prose-pre:overflow-x-auto
          prose-blockquote:border-l-indigo-500 prose-blockquote:text-gray-400 prose-blockquote:pl-3 prose-blockquote:italic
          prose-hr:border-white/10
          prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:text-indigo-300
        ">
          <ReactMarkdown>{displayed}</ReactMarkdown>
          {isStreaming && (
            <span className="inline-block w-0.5 h-4 bg-indigo-400 animate-pulse ml-0.5 align-middle" />
          )}
        </div>
      </div>
    </div>
  );
}
