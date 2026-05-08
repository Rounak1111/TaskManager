import { sendError } from '../utils/response.utils.js';

export function isAdmin(req, res, next) {
  if (req.userRole !== 'ADMIN') {
    return sendError(res, 'FORBIDDEN', 'Admin access required', 403);
  }
  next();
}

export function isAdminOrOwner(userIdToCheck) {
  return (req, res, next) => {
    if (req.userRole === 'ADMIN' || req.userId === userIdToCheck) {
      return next();
    }
    sendError(res, 'FORBIDDEN', 'Access denied', 403);
  };
}
