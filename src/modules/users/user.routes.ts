import { Router } from 'express';
import { userController } from './user.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { adminMiddleware } from '../../middleware/admin.middleware';

const router = Router();

// Admin-only: List all users
router.get('/', authMiddleware, adminMiddleware, (req, res, next) => userController.getAllUsers(req, res, next));

// Authenticated: Get user by ID
router.get('/:id', authMiddleware, (req, res, next) => userController.getUserById(req, res, next));

// Admin-only: Update user
router.patch('/:id', authMiddleware, adminMiddleware, (req, res, next) => userController.updateUser(req, res, next));

// Admin-only: Delete user
router.delete('/:id', authMiddleware, adminMiddleware, (req, res, next) => userController.deleteUser(req, res, next));

export default router;

