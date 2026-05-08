import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.utils.js';
import { logger } from '../utils/logger.js';

const prisma = new PrismaClient();

export async function registerUser(userData) {
  const { name, email, password, role } = userData;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    const error = new Error('Email already registered');
    error.code = 'CONFLICT';
    error.statusCode = 409;
    throw error;
  }

  const password_hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password_hash,
      role: role || 'MEMBER',
    },
  });

  await prisma.activityLog.create({
    data: {
      user_id: user.id,
      action: 'register',
      entity_type: 'User',
      entity_id: user.id,
    },
  });

  logger.info(`User registered: ${email}`);

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  await prisma.user.update({
    where: { id: user.id },
    data: { refresh_token: refreshToken },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function loginUser(email, password) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const error = new Error('Invalid email or password');
    error.code = 'UNAUTHORIZED';
    error.statusCode = 401;
    throw error;
  }

  const isValidPassword = await bcrypt.compare(password, user.password_hash);
  if (!isValidPassword) {
    const error = new Error('Invalid email or password');
    error.code = 'UNAUTHORIZED';
    error.statusCode = 401;
    throw error;
  }

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  await prisma.user.update({
    where: { id: user.id },
    data: { refresh_token: refreshToken },
  });

  logger.info(`User logged in: ${email}`);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function refreshAccessToken(refreshToken) {
  const decoded = verifyRefreshToken(refreshToken);
  if (!decoded) {
    const error = new Error('Invalid or expired refresh token');
    error.code = 'UNAUTHORIZED';
    error.statusCode = 401;
    throw error;
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
  if (!user || user.refresh_token !== refreshToken) {
    const error = new Error('Invalid refresh token');
    error.code = 'UNAUTHORIZED';
    error.statusCode = 401;
    throw error;
  }

  const accessToken = generateAccessToken(user.id, user.role);
  return { accessToken };
}

export async function logoutUser(userId) {
  await prisma.user.update({
    where: { id: userId },
    data: { refresh_token: null },
  });
  logger.info(`User logged out: ${userId}`);
}

export async function getCurrentUser(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const error = new Error('User not found');
    error.code = 'NOT_FOUND';
    error.statusCode = 404;
    throw error;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
