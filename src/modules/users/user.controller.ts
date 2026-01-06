import { Request, Response, NextFunction } from 'express';
import { userService, UpdateUserInput } from './user.service';
import { sendSuccess, sendError } from '../../utils/responses';

export class UserController {
  async getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        sendError(res, 'User ID is required', 400);
        return;
      }

      const user = await userService.getUserById(id);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }

  async getAllUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await userService.getAllUsers();
      sendSuccess(res, users);
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        sendError(res, 'User ID is required', 400);
        return;
      }

      const { email, name, password, isAdmin } = req.body as UpdateUserInput;
      
      // Validate at least one field is being updated
      if (email === undefined && name === undefined && password === undefined && isAdmin === undefined) {
        sendError(res, 'At least one field must be provided to update', 400);
        return;
      }

      // Validate password length if provided
      if (password !== undefined && password.length < 6) {
        sendError(res, 'Password must be at least 6 characters', 400);
        return;
      }

      // Prevent removing your own admin status
      if (req.user && req.user.id === id && isAdmin === false) {
        sendError(res, 'Cannot remove your own admin status', 400);
        return;
      }

      const updatedUser = await userService.updateUser(id, { email, name, password, isAdmin });
      sendSuccess(res, updatedUser);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'User not found') {
          sendError(res, error.message, 404);
          return;
        }
        if (error.message === 'Email already in use') {
          sendError(res, error.message, 409);
          return;
        }
        if (error.message === 'Cannot remove the last admin') {
          sendError(res, error.message, 400);
          return;
        }
      }
      next(error);
    }
  }

  async deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        sendError(res, 'User ID is required', 400);
        return;
      }

      // Prevent self-deletion
      if (req.user && req.user.id === id) {
        sendError(res, 'Cannot delete your own account', 400);
        return;
      }

      const result = await userService.deleteUser(id);
      sendSuccess(res, result);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'User not found') {
          sendError(res, error.message, 404);
          return;
        }
        if (error.message === 'Cannot delete the last admin') {
          sendError(res, error.message, 400);
          return;
        }
      }
      next(error);
    }
  }
}

export const userController = new UserController();

