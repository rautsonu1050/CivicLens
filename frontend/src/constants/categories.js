export const ISSUE_CATEGORIES = [
  {
    id: 'pothole',
    label: 'Pothole / Road Damage',
    shortLabel: 'Road Damage',
    icon: 'Construction',
    color: '#DC4C4C',
    bgColor: '#FDECEC',
    department: 'Roads & Infrastructure',
  },
  {
    id: 'garbage',
    label: 'Garbage Accumulation',
    shortLabel: 'Garbage',
    icon: 'Trash2',
    color: '#E69A35',
    bgColor: '#FDF4E7',
    department: 'Sanitation & Waste',
  },
  {
    id: 'streetlight',
    label: 'Broken Streetlight',
    shortLabel: 'Streetlight',
    icon: 'LightbulbOff',
    color: '#438BC5',
    bgColor: '#EAF3FA',
    department: 'Electrical & Lighting',
  },
  {
    id: 'drainage',
    label: 'Drainage Problem',
    shortLabel: 'Drainage',
    icon: 'Droplets',
    color: '#2F7667',
    bgColor: '#E6F4EE',
    department: 'Water & Drainage',
  },
  {
    id: 'footpath',
    label: 'Damaged Footpath',
    shortLabel: 'Footpath',
    icon: 'Footprints',
    color: '#687871',
    bgColor: '#EAF0EC',
    department: 'Roads & Infrastructure',
  },
  {
    id: 'water_leakage',
    label: 'Water Leakage',
    shortLabel: 'Water Leak',
    icon: 'Waves',
    color: '#438BC5',
    bgColor: '#EAF3FA',
    department: 'Water & Drainage',
  },
  {
    id: 'other',
    label: 'Other',
    shortLabel: 'Other',
    icon: 'AlertCircle',
    color: '#8B9B91',
    bgColor: '#F0F3F1',
    department: 'General Civic Services',
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  ISSUE_CATEGORIES.map((category) => [category.id, category])
);

export const getCategoryById = (id) =>
  CATEGORY_MAP[id] || CATEGORY_MAP.other;