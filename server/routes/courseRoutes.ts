import { Router } from 'express';
import {
  createCourse,
  deleteCourse,
  getCourse,
  getCourses,
  updateCourse,
} from '../controllers/courseController.ts';
import { adminOnly, protect } from '../middleware/authMiddleware.ts';

const router = Router();

router.route('/').get(getCourses).post(protect, adminOnly, createCourse);
router
  .route('/:id')
  .get(getCourse)
  .put(protect, adminOnly, updateCourse)
  .delete(protect, adminOnly, deleteCourse);

export default router;
