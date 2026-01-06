import { Router } from 'express';
import { authController } from './auth.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { adminMiddleware } from '../../middleware/admin.middleware';

const router = Router();

// Admin-only: Create new user accounts
router.post('/register', authMiddleware, adminMiddleware, (req, res, next) => authController.register(req, res, next));

// Public: Login
router.post('/login', (req, res, next) => authController.login(req, res, next));

// Authenticated: Get current user
router.get('/me', authMiddleware, (req, res, next) => authController.getCurrentUser(req, res, next));

export default router;

