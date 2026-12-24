import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Public aggregate totals (no personal citizen data exposed)
router.get('/public-stats', analyticsController.getPublicStats);

router.use(protect, requireRole('authority'));
router.get('/overview', analyticsController.getOverview);
router.get('/categories', analyticsController.getCategoryBreakdown);
router.get('/severities', analyticsController.getSeverityBreakdown);
router.get('/hotspots', analyticsController.getHotspots);

export default router;