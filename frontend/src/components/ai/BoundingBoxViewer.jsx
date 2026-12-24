import React from 'react';

export function BoundingBoxViewer({ imageSrc, detections = [] }) {
  return (
    <div className="relative rounded-2xl bg-[#153B35] aspect-[16/10] overflow-hidden flex items-center justify-center">
      {imageSrc ? (
        <img
          src={imageSrc}
          alt="AI analyzed evidence"
          className="w-full h-full object-cover opacity-85"
        />
      ) : (
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #B8E0D2 1px, transparent 1px), linear-gradient(to bottom, #B8E0D2 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
      )}

      {detections.map((det, idx) => (
        <div
          key={idx}
          className="absolute border-2 border-[#E69A35] bg-[#E69A35]/15 rounded-lg p-1.5"
          style={{
            top: `${20 + idx * 14}%`,
            left: `${18 + idx * 12}%`,
            width: '42%',
            height: '38%',
          }}
        >
          <span className="px-2 py-0.5 rounded bg-[#E69A35] text-white text-[10px] font-bold uppercase">
            {det.label} · {det.confidence}%
          </span>
        </div>
      ))}
    </div>
  );
}

export default BoundingBoxViewer;