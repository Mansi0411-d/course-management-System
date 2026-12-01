import { Router } from 'express';
import {
  cancelEnrollment,
  enrollCourse,
  getEnrollments,
  updateEnrollmentStatus,
} from '../controllers/enrollmentController.ts';
import { adminOnly, protect } from '../middleware/authMiddleware.ts';

const router = Router();

router.use(protect);

router.route('/').get(getEnrollments).post(enrollCourse);
router.patch('/:id/status', adminOnly, updateEnrollmentStatus);
router.delete('/:id', cancelEnrollment);

export default router;
