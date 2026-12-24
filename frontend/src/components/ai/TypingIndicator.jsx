import React from 'react';
import { Bot } from 'lucide-react';

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 text-xs text-[#64748B]">
      <div className="w-7 h-7 rounded-full bg-[#0F172A] text-[#A5B4FC] flex items-center justify-center">
        <Bot className="w-3.5 h-3.5" aria-hidden="true" />
      </div>
      <div className="bg-white border border-[#E5E9F2] rounded-2xl px-3.5 py-2 flex gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-bounce" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-bounce [animation-delay:120ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-bounce [animation-delay:240ms]" />
      </div>
    </div>
  );
}

export default TypingIndicator;