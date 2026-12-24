import React from 'react';

export function PolygonDetectionOverlay({
  detections = [],
  imgWidth = 1,
  imgHeight = 1,
  color = '#EF4444',
}) {
  if (!detections.length) return null;

  const safeW = Math.max(1, Number(imgWidth) || 1);
  const safeH = Math.max(1, Number(imgHeight) || 1);
  const strokeW = Math.max(2, Math.round(safeW / 210));
  const fontSize = Math.max(12, Math.round(safeW / 32));

  return (
    <svg
      viewBox={`0 0 ${safeW} ${safeH}`}
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    >
      {detections.map((det, idx) => {
        const label = `${(det.class || 'issue').replace(/_/g, ' ')} ${Math.round(
          (det.confidence || 0) * 100
        )}%`;
        const hasPolygon = Array.isArray(det.polygon) && det.polygon.length >= 3;

        if (hasPolygon) {
          const pts = det.polygon.map(([x, y]) => `${x},${y}`).join(' ');
          let minY = safeH;
          let anchorX = safeW / 2;
          det.polygon.forEach(([x, y]) => {
            if (y < minY) {
              minY = y;
              anchorX = x;
            }
          });

          let textAnchor = 'middle';
          let labelX = anchorX;
          if (anchorX < safeW * 0.22) {
            textAnchor = 'start';
            labelX = Math.max(8, anchorX);
          } else if (anchorX > safeW * 0.78) {
            textAnchor = 'end';
            labelX = Math.min(safeW - 8, anchorX);
          }
          const labelY = Math.max(fontSize + 4, minY - 6);

          return (
            <g key={idx}>
              <polygon
                points={pts}
                fill="rgba(239, 68, 68, 0.16)"
                stroke={color}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              <text
                x={labelX}
                y={labelY}
                textAnchor={textAnchor}
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth={Math.max(3, fontSize / 4)}
                paintOrder="stroke"
                fontSize={fontSize}
                fontWeight="700"
              >
                {label}
              </text>
            </g>
          );
        }

        const b = det.bounding_box || {};
        if (typeof b.x1 !== 'number') return null;
        const labelY = Math.max(fontSize + 4, b.y1 - 6);
        let textAnchor = 'start';
        let labelX = Math.max(8, b.x1 + 4);
        if (b.x1 > safeW * 0.75) {
          textAnchor = 'end';
          labelX = Math.min(safeW - 8, b.x2 - 4);
        }

        return (
          <g key={idx}>
            <rect
              x={b.x1}
              y={b.y1}
              width={Math.max(1, b.x2 - b.x1)}
              height={Math.max(1, b.y2 - b.y1)}
              fill="rgba(239, 68, 68, 0.14)"
              stroke={color}
              strokeWidth={strokeW}
              rx={4}
            />
            <text
              x={labelX}
              y={labelY}
              textAnchor={textAnchor}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={Math.max(3, fontSize / 4)}
              paintOrder="stroke"
              fontSize={fontSize}
              fontWeight="700"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}