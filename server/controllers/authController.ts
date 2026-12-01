import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import { env } from '../config/env.ts';
import { store } from '../data/store.ts';
import { AuthenticatedRequest } from '../middleware/authMiddleware.ts';

const generateToken = (id: string): string => {
  return jwt.sign({ id }, env.JWT_SECRET, { expiresIn: '1d' });
};

function safeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getAdminStatus = async (_req: Request, res: Response): Promise<void> => {
  try {
    const hasAdmin = await store.hasAnyAdmin();
    const hasEnvAdmin = Boolean(env.ADMIN_PASSCODE);
    res.json({
      success: true,
      adminClaimed: hasAdmin || hasEnvAdmin,
      envAdminConfigured: hasEnvAdmin,
      storageMode: store.getStorageMode(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to inspect admin status',
    });
  }
};

export const claimAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const hasAdmin = await store.hasAnyAdmin();
    if (hasAdmin || env.ADMIN_PASSCODE) {
      res.status(403).json({
        success: false,
        message: 'Admin account has already been claimed',
      });
      return;
    }

    const { name, email, password } = req.body ?? {};
    if (!isNonEmptyString(name) || !isNonEmptyString(email) || !isNonEmptyString(password)) {
      res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
      return;
    }

    if (!EMAIL_RE.test(email.trim())) {
      res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
      return;
    }

    const existing = await store.findUserByEmail(email);
    if (existing) {
      res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const adminUser = await store.createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: 'admin',
    });

    res.status(201).json({
      success: true,
      message: 'Admin access claimed successfully',
      token: generateToken(adminUser._id),
      user: {
        id: adminUser._id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to claim admin account',
    });
  }
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body ?? {};

    if (!isNonEmptyString(name) || !isNonEmptyString(email) || !isNonEmptyString(password)) {
      res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
      return;
    }

    if (!EMAIL_RE.test(email.trim())) {
      res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
      return;
    }

    const existingUser = await store.findUserByEmail(email);
    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await store.createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: 'student',
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Registration failed',
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body ?? {};

    if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
      res.status(400).json({
        success: false,
        message: 'Email and password required',
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Server-configured ADMIN_PASSCODE override
    if (env.ADMIN_PASSCODE) {
      const targetAdminEmail = env.ADMIN_EMAIL || 'admin@meridian.edu';
      const existingUser = await store.findUserByEmail(normalizedEmail, true);
      const isConfiguredAdminEmail =
        normalizedEmail === targetAdminEmail || existingUser?.role === 'admin';

      if (isConfiguredAdminEmail && safeStringEqual(password, env.ADMIN_PASSCODE)) {
        let adminUser = existingUser;
        if (!adminUser) {
          const hashed = await bcrypt.hash(env.ADMIN_PASSCODE, 10);
          adminUser = await store.createUser({
            name: 'System Administrator',
            email: normalizedEmail,
            password: hashed,
            role: 'admin',
          });
        }
        res.json({
          success: true,
          message: 'Login successful',
          token: generateToken(adminUser._id),
          user: {
            id: adminUser._id,
            name: adminUser.name,
            email: adminUser.email,
            role: adminUser.role,
          },
        });
        return;
      }
    }

    const user = await store.findUserByEmail(normalizedEmail, true);

    if (!user || !user.password) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Login successful',
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Login failed',
    });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Please login first' });
    return;
  }
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
};
