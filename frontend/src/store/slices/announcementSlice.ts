import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import announcementAPI from "../../services/announcementAPI";
import type { Announcement } from "../../types";

interface AnnouncementState {
  announcements: Announcement[];
  currentAnnouncement: Announcement | null;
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

const initialState: AnnouncementState = {
  announcements: [],
  currentAnnouncement: null,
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
export const fetchAnnouncements = createAsyncThunk(
  "announcements/fetchAnnouncements",
  async (
    params: {
      page?: number;
      limit?: number;
      category?: string;
      priority?: string;
      search?: string;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await announcementAPI.getAnnouncements(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch announcements"
      );
    }
  }
);

export const fetchAnnouncementById = createAsyncThunk(
  "announcements/fetchAnnouncementById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await announcementAPI.getAnnouncementById(id);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch announcement"
      );
    }
  }
);

export const createAnnouncement = createAsyncThunk(
  "announcements/createAnnouncement",
  async (announcementData: Partial<Announcement>, { rejectWithValue }) => {
    try {
      const response = await announcementAPI.createAnnouncement(
        announcementData
      );
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to create announcement"
      );
    }
  }
);

export const updateAnnouncement = createAsyncThunk(
  "announcements/updateAnnouncement",
  async (
    { id, data }: { id: string; data: Partial<Announcement> },
    { rejectWithValue }
  ) => {
    try {
      const response = await announcementAPI.updateAnnouncement(id, data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to update announcement"
      );
    }
  }
);

export const deleteAnnouncement = createAsyncThunk(
  "announcements/deleteAnnouncement",
  async (id: string, { rejectWithValue }) => {
    try {
      await announcementAPI.deleteAnnouncement(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to delete announcement"
      );
    }
  }
);

export const fetchCategories = createAsyncThunk(
  "announcements/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await announcementAPI.getCategories();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch categories"
      );
    }
  }
);

const announcementSlice = createSlice({
  name: "announcements",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentAnnouncement: (state) => {
      state.currentAnnouncement = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch announcements
      .addCase(fetchAnnouncements.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAnnouncements.fulfilled, (state, action) => {
        state.isLoading = false;
        state.announcements = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchAnnouncements.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch announcement by ID
      .addCase(fetchAnnouncementById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAnnouncementById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentAnnouncement = action.payload;
      })
      .addCase(fetchAnnouncementById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create announcement
      .addCase(createAnnouncement.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createAnnouncement.fulfilled, (state, action) => {
        state.isLoading = false;
        state.announcements.unshift(action.payload);
      })
      .addCase(createAnnouncement.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update announcement
      .addCase(updateAnnouncement.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateAnnouncement.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.announcements.findIndex(
          (a) => a._id === action.payload._id
        );
        if (index !== -1) {
          state.announcements[index] = action.payload;
        }
        if (state.currentAnnouncement?._id === action.payload._id) {
          state.currentAnnouncement = action.payload;
        }
      })
      .addCase(updateAnnouncement.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Delete announcement
      .addCase(deleteAnnouncement.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteAnnouncement.fulfilled, (state, action) => {
        state.isLoading = false;
        state.announcements = state.announcements.filter(
          (a) => a._id !== action.payload
        );
      })
      .addCase(deleteAnnouncement.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
  },
});

export const { clearError, clearCurrentAnnouncement } =
  announcementSlice.actions;
export default announcementSlice.reducer;
