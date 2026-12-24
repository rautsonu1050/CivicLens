import { Router } from 'express';
import * as assistantController from '../controllers/assistantController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.post('/chat', assistantController.chat);

export default router;