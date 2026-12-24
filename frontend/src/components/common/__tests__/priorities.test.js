import { describe, it, expect } from 'vitest';
import { getPriorityByScore, PRIORITY_LEVELS } from '../../../constants/priorities.js';

describe('getPriorityByScore', () => {
  it('maps scores to the right priority bands', () => {
    expect(getPriorityByScore(90).id).toBe(PRIORITY_LEVELS.CRITICAL);
    expect(getPriorityByScore(80).id).toBe(PRIORITY_LEVELS.CRITICAL);
    expect(getPriorityByScore(65).id).toBe(PRIORITY_LEVELS.HIGH);
    expect(getPriorityByScore(40).id).toBe(PRIORITY_LEVELS.MEDIUM);
    expect(getPriorityByScore(15).id).toBe(PRIORITY_LEVELS.LOW);
  });
});