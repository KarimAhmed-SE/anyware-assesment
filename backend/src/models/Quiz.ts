import mongoose, { Document, Schema } from "mongoose";

export interface IQuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface IQuiz extends Document {
  title: string;
  description: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  timeLimit: number; // in minutes
  questions: IQuizQuestion[];
  isActive: boolean;
  createdBy: string;
  totalQuestions: number;
  passingScore: number; // percentage
  createdAt: Date;
  updatedAt: Date;
}

const QuizQuestionSchema = new Schema<IQuizQuestion>({
  question: {
    type: String,
    required: [true, "Question is required"],
    trim: true,
  },
  options: {
    type: [String],
    validate: {
      validator: function (options: string[]) {
        return options.length >= 2 && options.length <= 6;
      },
      message: "Options must be between 2 and 6",
    },
    required: true,
  },
  correctAnswer: {
    type: Number,
    required: [true, "Correct answer is required"],
    validate: {
      validator: function (this: IQuizQuestion, value: number) {
        return value >= 0 && value < this.options.length;
      },
      message: "Correct answer must be a valid option index",
    },
  },
  explanation: {
    type: String,
    trim: true,
    maxlength: [1000, "Explanation cannot exceed 1000 characters"],
  },
});

const QuizSchema = new Schema<IQuiz>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    timeLimit: {
      type: Number,
      required: [true, "Time limit is required"],
      min: [1, "Time limit must be at least 1 minute"],
      max: [300, "Time limit cannot exceed 300 minutes"],
    },
    questions: {
      type: [QuizQuestionSchema],
      validate: {
        validator: function (questions: IQuizQuestion[]) {
          return questions.length >= 1 && questions.length <= 50;
        },
        message: "Quiz must have between 1 and 50 questions",
      },
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: String,
      required: [true, "Creator is required"],
      trim: true,
    },
    totalQuestions: {
      type: Number,
      default: function (this: IQuiz) {
        return this.questions.length;
      },
    },
    passingScore: {
      type: Number,
      default: 70,
      min: [0, "Passing score cannot be negative"],
      max: [100, "Passing score cannot exceed 100"],
    },
  },
  {
    timestamps: true,
  }
);

// Update totalQuestions before saving
QuizSchema.pre("save", function (this: IQuiz) {
  this.totalQuestions = this.questions.length;
});

// Index for better query performance
QuizSchema.index({ category: 1, difficulty: 1 });
QuizSchema.index({ isActive: 1, createdAt: -1 });

export default mongoose.model<IQuiz>("Quiz", QuizSchema);
