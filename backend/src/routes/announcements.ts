import express, { Request, Response } from "express";
import Announcement from "../models/Announcement";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";
import { asyncHandler } from "../middleware/errorHandler";

const router = express.Router();

// @desc    Get all announcements
// @route   GET /api/announcements
// @access  Public
router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const category = req.query.category as string;
    const priority = req.query.priority as string;
    const search = req.query.search as string;

    // Build query
    const query: any = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (priority) {
      query.priority = priority;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    // Filter out expired announcements
    query.$or = [
      { expiryDate: { $exists: false } },
      { expiryDate: null },
      { expiryDate: { $gt: new Date() } },
    ];

    const skip = (page - 1) * limit;

    const [announcements, total] = await Promise.all([
      Announcement.find(query)
        .sort({ priority: -1, publishDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Announcement.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: announcements,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  })
);

// @desc    Get announcement by ID
// @route   GET /api/announcements/:id
// @access  Public
router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      res.status(404).json({
        success: false,
        error: "Announcement not found",
      });
      return;
    }

    res.json({
      success: true,
      data: announcement,
    });
  })
);

// @desc    Create new announcement
// @route   POST /api/announcements
// @access  Private (Admin only)
router.post(
  "/",
  authenticate,
  authorize("admin"),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { title, content, priority, category, publishDate, expiryDate } =
      req.body;

    const announcement = await Announcement.create({
      title,
      content,
      author: `${req.user!.firstName} ${req.user!.lastName}`,
      priority,
      category,
      publishDate: publishDate ? new Date(publishDate) : new Date(),
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
    });

    res.status(201).json({
      success: true,
      data: announcement,
    });
  })
);

// @desc    Update announcement
// @route   PUT /api/announcements/:id
// @access  Private (Admin only)
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const {
      title,
      content,
      priority,
      category,
      isActive,
      publishDate,
      expiryDate,
    } = req.body;

    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      res.status(404).json({
        success: false,
        error: "Announcement not found",
      });
      return;
    }

    // Update fields
    if (title !== undefined) announcement.title = title;
    if (content !== undefined) announcement.content = content;
    if (priority !== undefined) announcement.priority = priority;
    if (category !== undefined) announcement.category = category;
    if (isActive !== undefined) announcement.isActive = isActive;
    if (publishDate !== undefined)
      announcement.publishDate = new Date(publishDate);
    if (expiryDate !== undefined) {
      announcement.expiryDate = expiryDate ? new Date(expiryDate) : null;
    }

    await announcement.save();

    res.json({
      success: true,
      data: announcement,
    });
  })
);

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Private (Admin only)
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      res.status(404).json({
        success: false,
        error: "Announcement not found",
      });
      return;
    }

    await Announcement.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Announcement deleted successfully",
    });
  })
);

// @desc    Get announcement categories
// @route   GET /api/announcements/categories/list
// @access  Public
router.get(
  "/categories/list",
  asyncHandler(async (req: Request, res: Response) => {
    const categories = await Announcement.distinct("category", {
      isActive: true,
    });

    res.json({
      success: true,
      data: categories,
    });
  })
);

export default router;
