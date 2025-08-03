import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import quizAPI from "../../services/quizAPI";
import type { Quiz, QuizResult } from "../../types";

interface QuizState {
  quizzes: Quiz[];
  currentQuiz: Quiz | null;
  quizResult: QuizResult | null;
  categories: string[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const initialState: QuizState = {
  quizzes: [],
  currentQuiz: null,
  quizResult: null,
  categories: [],
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
};

// Async thunks
export const fetchQuizzes = createAsyncThunk(
  "quizzes/fetchQuizzes",
  async (
    params: {
      page?: number;
      limit?: number;
      category?: string;
      difficulty?: string;
      search?: string;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await quizAPI.getQuizzes(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch quizzes"
      );
    }
  }
);

export const fetchQuizById = createAsyncThunk(
  "quizzes/fetchQuizById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await quizAPI.getQuizById(id);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch quiz"
      );
    }
  }
);

export const submitQuiz = createAsyncThunk(
  "quizzes/submitQuiz",
  async (
    { id, answers }: { id: string; answers: number[] },
    { rejectWithValue }
  ) => {
    try {
      const response = await quizAPI.submitQuiz(id, answers);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to submit quiz"
      );
    }
  }
);

export const createQuiz = createAsyncThunk(
  "quizzes/createQuiz",
  async (quizData: Partial<Quiz>, { rejectWithValue }) => {
    try {
      const response = await quizAPI.createQuiz(quizData);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to create quiz"
      );
    }
  }
);

export const updateQuiz = createAsyncThunk(
  "quizzes/updateQuiz",
  async (
    { id, data }: { id: string; data: Partial<Quiz> },
    { rejectWithValue }
  ) => {
    try {
      const response = await quizAPI.updateQuiz(id, data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to update quiz"
      );
    }
  }
);

export const deleteQuiz = createAsyncThunk(
  "quizzes/deleteQuiz",
  async (id: string, { rejectWithValue }) => {
    try {
      await quizAPI.deleteQuiz(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to delete quiz"
      );
    }
  }
);

export const fetchQuizCategories = createAsyncThunk(
  "quizzes/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await quizAPI.getCategories();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch categories"
      );
    }
  }
);

const quizSlice = createSlice({
  name: "quizzes",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentQuiz: (state) => {
      state.currentQuiz = null;
    },
    clearQuizResult: (state) => {
      state.quizResult = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch quizzes
      .addCase(fetchQuizzes.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchQuizzes.fulfilled, (state, action) => {
        state.isLoading = false;
        state.quizzes = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchQuizzes.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch quiz by ID
      .addCase(fetchQuizById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchQuizById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentQuiz = action.payload;
      })
      .addCase(fetchQuizById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Submit quiz
      .addCase(submitQuiz.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(submitQuiz.fulfilled, (state, action) => {
        state.isLoading = false;
        state.quizResult = action.payload;
      })
      .addCase(submitQuiz.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create quiz
      .addCase(createQuiz.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createQuiz.fulfilled, (state, action) => {
        state.isLoading = false;
        state.quizzes.unshift(action.payload);
      })
      .addCase(createQuiz.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update quiz
      .addCase(updateQuiz.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateQuiz.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.quizzes.findIndex(
          (q) => q._id === action.payload._id
        );
        if (index !== -1) {
          state.quizzes[index] = action.payload;
        }
        if (state.currentQuiz?._id === action.payload._id) {
          state.currentQuiz = action.payload;
        }
      })
      .addCase(updateQuiz.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Delete quiz
      .addCase(deleteQuiz.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteQuiz.fulfilled, (state, action) => {
        state.isLoading = false;
        state.quizzes = state.quizzes.filter((q) => q._id !== action.payload);
      })
      .addCase(deleteQuiz.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch categories
      .addCase(fetchQuizCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
  },
});

export const { clearError, clearCurrentQuiz, clearQuizResult } =
  quizSlice.actions;
export default quizSlice.reducer;
