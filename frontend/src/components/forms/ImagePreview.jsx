import React from 'react';
import { X } from 'lucide-react';

export function ImagePreview({ src, fileName, onRemove }) {
  if (!src) return null;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#E1E9E4] bg-[#F4F7F5]">
      <img
        src={src}
        alt={fileName || 'Uploaded preview'}
        className="w-full max-h-80 object-contain mx-auto"
      />
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove image"
          className="absolute top-3 right-3 p-2 rounded-xl bg-white/95 text-[#DC4C4C] border border-[#E1E9E4] shadow-sm hover:bg-[#FDECEC] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
      {fileName && (
        <div className="px-4 py-2.5 bg-white border-t border-[#E1E9E4] text-xs text-[#687871]">
          {fileName}
        </div>
      )}
    </div>
  );
}

export default ImagePreview;