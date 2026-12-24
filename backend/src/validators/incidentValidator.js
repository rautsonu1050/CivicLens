import { z } from 'zod';

export const updateIncidentStatusSchema = z.object({
  status: z.enum([
    'submitted',
    'under_review',
    'assigned',
    'in_progress',
    'resolved',
    'rejected',
  ]),
  note: z.string().trim().max(500).optional(),
});

export const assignDepartmentSchema = z.object({
  departmentId: z.string().min(1, 'Department ID is required.'),
  note: z.string().trim().max(500).optional(),
});

export const addCommentSchema = z.object({
  text: z.string().trim().min(2, 'Comment cannot be empty.').max(1000),
});