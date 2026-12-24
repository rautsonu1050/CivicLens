import { Router } from 'express';
import * as aiController from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect);
router.get('/health', aiController.getAIStatus);
router.post('/detect', uploadSingleImage, aiController.analyzeImage);

export default router;