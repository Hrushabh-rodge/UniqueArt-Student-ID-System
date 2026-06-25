import express from 'express';
import { registerAdmin, loginAdmin, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Only allow signup if no admin exists yet (first-time setup)
router.post('/signup', registerAdmin);
router.post('/login', loginAdmin);
router.get('/me', protect, getMe);

export default router;
