import express, { Request, Response } from "express";
import Quiz from "../models/Quiz";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";
import { asyncHandler } from "../middleware/errorHandler";

const router = express.Router();

// @desc    Get all quizzes
// @route   GET /api/quizzes
// @access  Public
router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const category = req.query.category as string;
    const difficulty = req.query.difficulty as string;
    const search = req.query.search as string;

    // Build query
    const query: any = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (difficulty) {
      query.difficulty = difficulty;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [quizzes, total] = await Promise.all([
      Quiz.find(query)
        .select("-questions.correctAnswer -questions.explanation")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Quiz.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: quizzes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  })
);

// @desc    Get quiz by ID (for taking quiz)
// @route   GET /api/quizzes/:id
// @access  Public
router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const quiz = await Quiz.findById(req.params.id).select(
      "-questions.correctAnswer -questions.explanation"
    );

    if (!quiz || !quiz.isActive) {
      res.status(404).json({
        success: false,
        error: "Quiz not found",
      });
      return;
    }

    res.json({
      success: true,
      data: quiz,
    });
  })
);

// @desc    Get quiz by ID with answers (for admin/review)
// @route   GET /api/quizzes/:id/admin
// @access  Private (Admin only)
router.get(
  "/:id/admin",
  authenticate,
  authorize("admin"),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404).json({
        success: false,
        error: "Quiz not found",
      });
      return;
    }

    res.json({
      success: true,
      data: quiz,
    });
  })
);

// @desc    Submit quiz answers and get results
// @route   POST /api/quizzes/:id/submit
// @access  Public
router.post(
  "/:id/submit",
  asyncHandler(async (req: Request, res: Response) => {
    const { answers } = req.body; // Array of answer indices

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz || !quiz.isActive) {
      res.status(404).json({
        success: false,
        error: "Quiz not found",
      });
      return;
    }

    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
      res.status(400).json({
        success: false,
        error: "Invalid answers format",
      });
      return;
    }

    // Calculate score
    let correctAnswers = 0;
    const results = quiz.questions.map((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      if (isCorrect) correctAnswers++;

      return {
        question: question.question,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation,
      };
    });

    const score = Math.round((correctAnswers / quiz.questions.length) * 100);
    const passed = score >= quiz.passingScore;

    res.json({
      success: true,
      data: {
        score,
        correctAnswers,
        totalQuestions: quiz.questions.length,
        passed,
        passingScore: quiz.passingScore,
        results,
      },
    });
  })
);

// @desc    Create new quiz
// @route   POST /api/quizzes
// @access  Private (Admin only)
router.post(
  "/",
  authenticate,
  authorize("admin"),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const {
      title,
      description,
      category,
      difficulty,
      timeLimit,
      questions,
      passingScore,
    } = req.body;

    const quiz = await Quiz.create({
      title,
      description,
      category,
      difficulty,
      timeLimit,
      questions,
      createdBy: `${req.user!.firstName} ${req.user!.lastName}`,
      passingScore: passingScore || 70,
    });

    res.status(201).json({
      success: true,
      data: quiz,
    });
  })
);

// @desc    Update quiz
// @route   PUT /api/quizzes/:id
// @access  Private (Admin only)
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const {
      title,
      description,
      category,
      difficulty,
      timeLimit,
      questions,
      isActive,
      passingScore,
    } = req.body;

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404).json({
        success: false,
        error: "Quiz not found",
      });
      return;
    }

    // Update fields
    if (title !== undefined) quiz.title = title;
    if (description !== undefined) quiz.description = description;
    if (category !== undefined) quiz.category = category;
    if (difficulty !== undefined) quiz.difficulty = difficulty;
    if (timeLimit !== undefined) quiz.timeLimit = timeLimit;
    if (questions !== undefined) quiz.questions = questions;
    if (isActive !== undefined) quiz.isActive = isActive;
    if (passingScore !== undefined) quiz.passingScore = passingScore;

    await quiz.save();

    res.json({
      success: true,
      data: quiz,
    });
  })
);

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
// @access  Private (Admin only)
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404).json({
        success: false,
        error: "Quiz not found",
      });
      return;
    }

    await Quiz.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Quiz deleted successfully",
    });
  })
);

// @desc    Get quiz categories
// @route   GET /api/quizzes/categories/list
// @access  Public
router.get(
  "/categories/list",
  asyncHandler(async (req: Request, res: Response) => {
    const categories = await Quiz.distinct("category", { isActive: true });

    res.json({
      success: true,
      data: categories,
    });
  })
);

export default router;
