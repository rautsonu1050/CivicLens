import { Router } from 'express';
import * as incidentController from '../controllers/incidentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import {
  updateIncidentStatusSchema,
  assignDepartmentSchema,
  addCommentSchema,
} from '../validators/incidentValidator.js';

const router = Router();

router.use(protect);

router.get('/', incidentController.listIncidents);
router.get('/public-map', incidentController.getPublicMapIncidents);
router.get('/:id', incidentController.getIncidentById);
router.post('/:id/confirm', requireRole('citizen'), incidentController.confirmIncident);

router.patch(
  '/:id/status',
  requireRole('authority'),
  validateBody(updateIncidentStatusSchema),
  incidentController.updateStatus
);
router.patch(
  '/:id/assign',
  requireRole('authority'),
  validateBody(assignDepartmentSchema),
  incidentController.assignDepartment
);
router.post(
  '/:id/comments',
  requireRole('authority'),
  validateBody(addCommentSchema),
  incidentController.addComment
);

export default router;