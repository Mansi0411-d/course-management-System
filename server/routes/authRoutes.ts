import { Router } from 'express';
import {
  claimAdmin,
  getAdminStatus,
  getMe,
  login,
  register,
} from '../controllers/authController.ts';
import { protect } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/admin-status', getAdminStatus);
router.post('/claim-admin', claimAdmin);
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

export default router;
