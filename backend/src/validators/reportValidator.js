import { z } from 'zod';

const CATEGORIES = [
  'pothole',
  'garbage',
  'streetlight',
  'drainage',
  'footpath',
  'water_leakage',
  'other',
];

export const createReportSchema = z.object({
  category: z.enum(CATEGORIES, {
    errorMap: () => ({ message: 'Please select a valid issue category.' }),
  }),
  description: z.string().trim().min(10, 'Description must be at least 10 characters.').max(2000),
  notes: z.string().trim().max(500).optional(),
  location: z.string().trim().min(3, 'Location address is required.'),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

export const updateReportSchema = z.object({
  description: z.string().trim().min(10).max(2000).optional(),
  notes: z.string().trim().max(500).optional(),
  location: z.string().trim().min(3).optional(),
});