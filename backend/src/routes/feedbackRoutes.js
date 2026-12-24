// backend/src/routes/feedbackRoutes.js
import { Router } from 'express';
import * as feedbackController from '../controllers/feedbackController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, requireRole('authority'));
router.post('/', feedbackController.submitFeedback);
router.get('/approved-dataset', feedbackController.exportApprovedDataset);

export default router;