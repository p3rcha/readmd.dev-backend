import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/responses';

/**
 * Admin middleware - must be used AFTER authMiddleware
 * Checks if the authenticated user has admin privileges
 */
export function adminMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    sendError(res, 'Authentication required', 401);
    return;
  }

  if (!req.user.isAdmin) {
    sendError(res, 'Admin access required', 403);
    return;
  }

  next();
}

