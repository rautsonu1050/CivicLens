import React from 'react';
import { Bot, User } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function ChatMessage({ message }) {
  const isUser = message.sender === 'user';

  return (
    <div className={cn('flex items-end gap-2', isUser && 'justify-end')}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-[#0F172A] text-[#A5B4FC] flex items-center justify-center shrink-0">
          <Bot className="w-3.5 h-3.5" aria-hidden="true" />
        </div>
      )}

      <div
        className={cn(
          'max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs',
          isUser
            ? 'bg-[#4F46E5] text-white rounded-br-sm'
            : 'bg-white text-[#0F172A] border border-[#E5E9F2] rounded-bl-sm'
        )}
      >
        <p className="whitespace-pre-line">{message.text}</p>
        {message.time && (
          <p
            className={cn(
              'text-[10px] mt-1',
              isUser ? 'text-indigo-100 text-right' : 'text-[#94A3B8]'
            )}
          >
            {message.time}
          </p>
        )}
      </div>

      {isUser && (
        <div className="w-7 h-7 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
          <User className="w-3.5 h-3.5" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export default ChatMessage;