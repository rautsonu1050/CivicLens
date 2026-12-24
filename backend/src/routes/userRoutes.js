// backend/src/routes/userRoutes.js
import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/profile', userController.getProfile);
router.patch('/profile', userController.updateProfile);

export default router;