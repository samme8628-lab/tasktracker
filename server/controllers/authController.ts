import { Request, Response } from 'express';
import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { getIsConnected } from '../config/db.js';
import { memoryStore } from '../memoryStore.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';

const JWT_SECRET: Secret = process.env.JWT_SECRET || 'friendly_task_tracker_jwt_secret_2026';
const JWT_EXPIRE: string = process.env.JWT_EXPIRE || '7d';

const generateToken = (id: string, email: string, name?: string): string => {
  const options: SignOptions = { expiresIn: JWT_EXPIRE as SignOptions['expiresIn'] };
  return jwt.sign({ id, email, name }, JWT_SECRET, options);
};

// @desc Register new user
// @route POST /api/auth/register
export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ message: 'Please provide name, email, and password.' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ message: 'Password must be at least 6 characters long.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ message: 'Please provide a valid email address.' });
      return;
    }

    if (getIsConnected()) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        res.status(400).json({ message: 'An account with this email already exists.' });
        return;
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = await User.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
      });

      const token = generateToken((newUser._id as unknown as string).toString(), newUser.email, newUser.name);

      res.status(201).json({
        token,
        user: {
          id: (newUser._id as unknown as string).toString(),
          name: newUser.name,
          email: newUser.email,
        },
      });
    } else {
      // Memory Store Fallback
      const existing = memoryStore.findUserByEmail(email);
      if (existing) {
        res.status(400).json({ message: 'An account with this email already exists.' });
        return;
      }

      const newUser = await memoryStore.createUser(name, email, password);
      const token = generateToken(newUser.id, newUser.email, newUser.name);

      res.status(201).json({
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
        },
      });
    }
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

// @desc Authenticate user & get token
// @route POST /api/auth/login
export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Please provide email and password.' });
      return;
    }

    if (getIsConnected()) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        res.status(400).json({ message: 'Invalid email or password.' });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        res.status(400).json({ message: 'Invalid email or password.' });
        return;
      }

      const token = generateToken((user._id as unknown as string).toString(), user.email, user.name);

      res.json({
        token,
        user: {
          id: (user._id as unknown as string).toString(),
          name: user.name,
          email: user.email,
        },
      });
    } else {
      // Memory Store Fallback
      const user = memoryStore.findUserByEmail(email);
      if (!user) {
        res.status(400).json({ message: 'Invalid email or password.' });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        res.status(400).json({ message: 'Invalid email or password.' });
        return;
      }

      const token = generateToken(user.id, user.email, user.name);

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login.' });
  }
};

// @desc Get user profile
// @route GET /api/auth/me
export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !req.user.id) {
      res.status(401).json({ message: 'Not authorized.' });
      return;
    }

    if (getIsConnected()) {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) {
        res.status(404).json({ message: 'User not found.' });
        return;
      }

      res.json({
        user: {
          id: (user._id as unknown as string).toString(),
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      });
    } else {
      const user = memoryStore.findUserById(req.user.id);
      if (!user) {
        res.status(404).json({ message: 'User not found.' });
        return;
      }

      res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      });
    }
  } catch (error) {
    console.error('getMe error:', error);
    res.status(500).json({ message: 'Server error retrieving user data.' });
  }
};
