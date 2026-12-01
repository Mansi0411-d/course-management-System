import { Router } from 'express';
import {
  createStudent,
  deleteStudent,
  getStudent,
  getStudents,
  updateStudent,
} from '../controllers/studentController.ts';
import { adminOnly, protect } from '../middleware/authMiddleware.ts';

const router = Router();

router.use(protect, adminOnly);

router.route('/').get(getStudents).post(createStudent);
router.route('/:id').get(getStudent).put(updateStudent).delete(deleteStudent);

export default router;
