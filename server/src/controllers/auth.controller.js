import { registerUser, loginUser, refreshAccessToken, logoutUser, getCurrentUser } from '../services/auth.service.js';
import { sendSuccess, sendError } from '../utils/response.utils.js';
import { logger } from '../utils/logger.js';

export async function register(req, res) {
  try {
    const result = await registerUser(req.validatedData);
    sendSuccess(
      res,
      { accessToken: result.accessToken, refreshToken: result.refreshToken, user: result.user },
      'User registered successfully',
      201
    );
  } catch (error) {
    logger.error('Register error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.validatedData;
    const result = await loginUser(email, password);
    sendSuccess(res, { accessToken: result.accessToken, refreshToken: result.refreshToken, user: result.user }, 'Login successful');
  } catch (error) {
    logger.error('Login error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function refresh(req, res) {
  try {
    const { refreshToken } = req.validatedData;
    const result = await refreshAccessToken(refreshToken);
    sendSuccess(res, { accessToken: result.accessToken }, 'Token refreshed');
  } catch (error) {
    logger.error('Refresh error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}

export async function logout(req, res) {
  try {
    await logoutUser(req.userId);
    sendSuccess(res, null, 'Logout successful');
  } catch (error) {
    logger.error('Logout error', error);
    sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
  }
}

export async function getMe(req, res) {
  try {
    const user = await getCurrentUser(req.userId);
    sendSuccess(res, user);
  } catch (error) {
    logger.error('GetMe error', error);
    if (error.statusCode) {
      sendError(res, error.code, error.message, error.statusCode);
    } else {
      sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  }
}
