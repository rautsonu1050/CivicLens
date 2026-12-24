export const PRIORITY_LEVELS = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
};

export const PRIORITY_META = {
  [PRIORITY_LEVELS.CRITICAL]: {
    id: PRIORITY_LEVELS.CRITICAL,
    label: 'Critical',
    minScore: 80,
    maxScore: 100,
    color: '#B63333',
    bgColor: '#FDECEC',
    borderColor: '#F6C9C9',
    dotColor: '#DC4C4C',
    slaHours: 12,
    description: 'Immediate civic risk requiring urgent dispatch.',
  },
  [PRIORITY_LEVELS.HIGH]: {
    id: PRIORITY_LEVELS.HIGH,
    label: 'High',
    minScore: 60,
    maxScore: 79,
    color: '#B5731B',
    bgColor: '#FDF4E7',
    borderColor: '#F5DFB8',
    dotColor: '#E69A35',
    slaHours: 24,
    description: 'Significant disruption affecting daily commuter safety.',
  },
  [PRIORITY_LEVELS.MEDIUM]: {
    id: PRIORITY_LEVELS.MEDIUM,
    label: 'Medium',
    minScore: 35,
    maxScore: 59,
    color: '#2B6DA3',
    bgColor: '#EAF3FA',
    borderColor: '#C8E0F4',
    dotColor: '#438BC5',
    slaHours: 72,
    description: 'Moderate issue scheduled for routine department review.',
  },
  [PRIORITY_LEVELS.LOW]: {
    id: PRIORITY_LEVELS.LOW,
    label: 'Low',
    minScore: 0,
    maxScore: 34,
    color: '#526258',
    bgColor: '#F0F3F1',
    borderColor: '#D6DFDA',
    dotColor: '#8B9B91',
    slaHours: 168,
    description: 'Minor localized issue with low immediate impact.',
  },
};

export const PRIORITY_OPTIONS = Object.values(PRIORITY_META);

export const getPriorityMeta = (level) =>
  PRIORITY_META[level] || PRIORITY_META[PRIORITY_LEVELS.LOW];

export const getPriorityByScore = (score) => {
  if (score >= 80) return PRIORITY_META[PRIORITY_LEVELS.CRITICAL];
  if (score >= 60) return PRIORITY_META[PRIORITY_LEVELS.HIGH];
  if (score >= 35) return PRIORITY_META[PRIORITY_LEVELS.MEDIUM];
  return PRIORITY_META[PRIORITY_LEVELS.LOW];
};