import React, { useRef } from 'react';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { validateImageFile } from '../../utils/validators.js';
import { APP_CONFIG } from '../../constants/config.js';
import { ImagePreview } from './ImagePreview.jsx';

export function ImageUploader({ previewUrl, fileName, onFileSelect, onRemove }) {
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    const { valid, error } = validateImageFile(file);
    if (!valid) {
      toast.error(error);
      return;
    }
    onFileSelect?.(file);
  };

  if (previewUrl) {
    return (
      <ImagePreview
        src={previewUrl}
        fileName={fileName}
        onRemove={() => {
          if (inputRef.current) inputRef.current.value = '';
          onRemove?.();
        }}
      />
    );
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleFile(e.dataTransfer.files?.[0]);
      }}
      className="border-2 border-dashed border-[#C9D6CE] hover:border-[#2F7667] rounded-2xl py-12 px-6 text-center bg-[#F4F7F5]/60 transition-colors cursor-pointer"
    >
      <div className="w-12 h-12 rounded-2xl bg-[#E6F4EE] text-[#2F7667] flex items-center justify-center mx-auto mb-3">
        <Upload className="w-6 h-6" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold text-[#153B35]">
        Drag & drop an image, or click to browse
      </p>
      <p className="text-xs text-[#91A099] mt-1">
        {APP_CONFIG.upload.allowedExtensions} · Max {APP_CONFIG.upload.maxFileSizeMB} MB
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={APP_CONFIG.upload.allowedTypes.join(',')}
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />
    </div>
  );
}

export default ImageUploader;