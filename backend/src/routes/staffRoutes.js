import { Router } from 'express';
import {
  getStaff,
  createStaff,
  updateStaff,
  deleteStaff
} from '../controllers/staffController.js';
import { verifyToken, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

// Staff roster management routes (Protected: Admin & Manager)
// The roster contains PII (phone, email) and payroll data (hourlyRate), so reading it
// must require authentication as well.
router.get('/', verifyToken, requireRole('admin', 'manager'), getStaff);
router.post('/', verifyToken, requireRole('admin', 'manager'), createStaff);
router.put('/:id', verifyToken, requireRole('admin', 'manager'), updateStaff);
router.delete('/:id', verifyToken, requireRole('admin'), deleteStaff);

export default router;
