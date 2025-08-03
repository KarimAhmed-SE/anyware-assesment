import express, { Request, Response } from "express";
import jwt, { SignOptions } from "jsonwebtoken";
import User from "../models/User";
import { asyncHandler } from "../middleware/errorHandler";

const router = express.Router();

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
router.post(
  "/register",
  asyncHandler(async (req: Request, res: Response) => {
    const { username, email, password, firstName, lastName, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      res.status(400).json({
        success: false,
        error: "User already exists with this email or username",
      });
      return;
    }

    // Create user
    const user = await User.create({
      username,
      email,
      password,
      firstName,
      lastName,
      role: role || "user",
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || "24h",
    } as SignOptions);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  })
);

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post(
  "/login",
  asyncHandler(async (req: Request, res: Response) => {
    const { login, password } = req.body;

    if (!login || !password) {
      res.status(400).json({
        success: false,
        error: "Please provide login credentials",
      });
      return;
    }

    // Find user by email or username
    const user = await User.findOne({
      $or: [{ email: login }, { username: login }],
      isActive: true,
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
      return;
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || "24h",
    } as SignOptions);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        lastLogin: user.lastLogin,
      },
    });
  })
);

// @desc    Demo login (no credentials required)
// @route   POST /api/auth/demo-login
// @access  Public
router.post(
  "/demo-login",
  asyncHandler(async (req: Request, res: Response) => {
    const { role = "user" } = req.body;

    // Create a demo user or use existing demo user
    let demoUser = await User.findOne({
      username: `demo-${role}`,
      email: `demo-${role}@example.com`,
    });

    if (!demoUser) {
      demoUser = await User.create({
        username: `demo-${role}`,
        email: `demo-${role}@example.com`,
        password: "demo123456",
        firstName: "Demo",
        lastName: "User",
        role: role === "admin" ? "admin" : "user",
      });
    }

    // Update last login
    demoUser.lastLogin = new Date();
    await demoUser.save();

    const token = jwt.sign({ id: demoUser._id }, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || "24h",
    } as SignOptions);

    res.json({
      success: true,
      token,
      user: {
        id: demoUser._id,
        username: demoUser.username,
        email: demoUser.email,
        firstName: demoUser.firstName,
        lastName: demoUser.lastName,
        role: demoUser.role,
        lastLogin: demoUser.lastLogin,
      },
    });
  })
);

export default router;
