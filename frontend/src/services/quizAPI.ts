import api from "./api";
import type {
  Quiz,
  QuizResult,
  PaginatedResponse,
  ApiResponse,
} from "../types";

export interface QuizParams {
  page?: number;
  limit?: number;
  category?: string;
  difficulty?: string;
  search?: string;
}

const quizAPI = {
  getQuizzes: (params: QuizParams = {}) =>
    api.get<PaginatedResponse<Quiz[]>>("/quizzes", { params }),

  getQuizById: (id: string) => api.get<ApiResponse<Quiz>>(`/quizzes/${id}`),

  getQuizByIdAdmin: (id: string) =>
    api.get<ApiResponse<Quiz>>(`/quizzes/${id}/admin`),

  submitQuiz: (id: string, answers: number[]) =>
    api.post<ApiResponse<QuizResult>>(`/quizzes/${id}/submit`, { answers }),

  createQuiz: (data: Partial<Quiz>) =>
    api.post<ApiResponse<Quiz>>("/quizzes", data),

  updateQuiz: (id: string, data: Partial<Quiz>) =>
    api.put<ApiResponse<Quiz>>(`/quizzes/${id}`, data),

  deleteQuiz: (id: string) => api.delete<ApiResponse<string>>(`/quizzes/${id}`),

  getCategories: () =>
    api.get<ApiResponse<string[]>>("/quizzes/categories/list"),
};

export default quizAPI;
