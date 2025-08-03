import api from "./api";
import type { Announcement, PaginatedResponse, ApiResponse } from "../types";

export interface AnnouncementParams {
  page?: number;
  limit?: number;
  category?: string;
  priority?: string;
  search?: string;
}

const announcementAPI = {
  getAnnouncements: (params: AnnouncementParams = {}) =>
    api.get<PaginatedResponse<Announcement[]>>("/announcements", { params }),

  getAnnouncementById: (id: string) =>
    api.get<ApiResponse<Announcement>>(`/announcements/${id}`),

  createAnnouncement: (data: Partial<Announcement>) =>
    api.post<ApiResponse<Announcement>>("/announcements", data),

  updateAnnouncement: (id: string, data: Partial<Announcement>) =>
    api.put<ApiResponse<Announcement>>(`/announcements/${id}`, data),

  deleteAnnouncement: (id: string) =>
    api.delete<ApiResponse<string>>(`/announcements/${id}`),

  getCategories: () =>
    api.get<ApiResponse<string[]>>("/announcements/categories/list"),
};

export default announcementAPI;
