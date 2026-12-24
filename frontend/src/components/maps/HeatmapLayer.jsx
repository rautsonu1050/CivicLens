import React from 'react';
import { Circle } from 'react-leaflet';
import { getPriorityMeta } from '../../constants/priorities.js';

export function HeatmapLayer({ points = [], visible = true }) {
  if (!visible) return null;

  return (
    <>
      {points.map((point) => {
        const color = getPriorityMeta(point.priority).dotColor;
        return (
          <Circle
            key={`heat-${point.id}`}
            center={[point.lat, point.lng]}
            radius={280}
            pathOptions={{
              color: 'transparent',
              fillColor: color,
              fillOpacity: 0.18,
            }}
          />
        );
      })}
    </>
  );
}

export default HeatmapLayer;