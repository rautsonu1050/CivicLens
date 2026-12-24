export const REPORT_STATUSES = {
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
};

export const STATUS_META = {
  [REPORT_STATUSES.SUBMITTED]: {
    id: REPORT_STATUSES.SUBMITTED,
    label: 'Submitted',
    color: '#438BC5',
    bgColor: '#EAF3FA',
    borderColor: '#C8E0F4',
    dotColor: '#438BC5',
    step: 1,
    description: 'Report received and queued for initial review.',
  },
  [REPORT_STATUSES.UNDER_REVIEW]: {
    id: REPORT_STATUSES.UNDER_REVIEW,
    label: 'Under Review',
    color: '#B5731B',
    bgColor: '#FDF4E7',
    borderColor: '#F5DFB8',
    dotColor: '#E69A35',
    step: 2,
    description: 'AI and authority team are verifying details.',
  },
  [REPORT_STATUSES.ASSIGNED]: {
    id: REPORT_STATUSES.ASSIGNED,
    label: 'Assigned',
    color: '#2F7667',
    bgColor: '#E6F4EE',
    borderColor: '#B8E0D2',
    dotColor: '#2F7667',
    step: 3,
    description: 'Assigned to the responsible municipal department.',
  },
  [REPORT_STATUSES.IN_PROGRESS]: {
    id: REPORT_STATUSES.IN_PROGRESS,
    label: 'In Progress',
    color: '#153B35',
    bgColor: '#EAF0EC',
    borderColor: '#C9D6CE',
    dotColor: '#153B35',
    step: 4,
    description: 'Field crew is actively resolving the issue.',
  },
  [REPORT_STATUSES.RESOLVED]: {
    id: REPORT_STATUSES.RESOLVED,
    label: 'Resolved',
    color: '#216F4E',
    bgColor: '#E8F5EF',
    borderColor: '#BFE4D3',
    dotColor: '#2F966B',
    step: 5,
    description: 'Issue has been resolved and verified.',
  },
  [REPORT_STATUSES.REJECTED]: {
    id: REPORT_STATUSES.REJECTED,
    label: 'Rejected',
    color: '#B63333',
    bgColor: '#FDECEC',
    borderColor: '#F6C9C9',
    dotColor: '#DC4C4C',
    step: 0,
    description: 'Report could not be verified or is outside scope.',
  },
};

export const STATUS_OPTIONS = Object.values(STATUS_META);

export const getStatusMeta = (status) =>
  STATUS_META[status] || STATUS_META[REPORT_STATUSES.SUBMITTED];