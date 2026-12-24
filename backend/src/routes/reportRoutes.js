import { Router } from 'express';
import * as reportController from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { uploadEvidenceMedia } from '../middleware/uploadMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import {
  createReportSchema,
  updateReportSchema,
} from '../validators/reportValidator.js';

const router = Router();

router.use(protect);

router.post(
  '/',
  requireRole('citizen'),
  uploadEvidenceMedia,
  validateBody(createReportSchema),
  reportController.createReport
);

router.get('/my-reports', requireRole('citizen'), reportController.getMyReports);
router.get('/:id', reportController.getReportById);
router.patch(
  '/:id',
  requireRole('citizen'),
  validateBody(updateReportSchema),
  reportController.updateReport
);
router.delete('/:id', requireRole('citizen'), reportController.deleteReport);

export default router;