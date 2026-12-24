import { describe, it, expect } from 'vitest';
import { formatCoordinates } from '../formatCoordinates.js';

describe('formatCoordinates', () => {
  it('formats latitude and longitude with compass directions', () => {
    expect(formatCoordinates(28.6139, 77.209)).toBe('28.6139° N, 77.2090° E');
    expect(formatCoordinates(-33.8688, -70.6693, 2)).toBe('33.87° S, 70.67° W');
  });

  it('returns an em dash for invalid inputs', () => {
    expect(formatCoordinates('abc', 77.2)).toBe('—');
  });
});