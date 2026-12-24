import React from 'react';

export function SuggestedPrompts({ prompts = [], onSelect }) {
  if (!prompts.length) return null;

  return (
    <div className="flex gap-1.5 overflow-x-auto py-1">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onSelect?.(prompt)}
          className="shrink-0 px-2.5 py-1 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4F46E5] text-[11px] font-medium transition-colors cursor-pointer"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

export default SuggestedPrompts;