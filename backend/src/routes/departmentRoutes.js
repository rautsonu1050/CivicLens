import { Router } from 'express';
import * as departmentController from '../controllers/departmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, requireRole('authority'));
router.get('/', departmentController.listDepartments);
router.post('/', departmentController.createDepartment);

export default router;