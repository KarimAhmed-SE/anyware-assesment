import mongoose, { Document, Schema } from "mongoose";

export interface IAnnouncement extends Document {
  title: string;
  content: string;
  author: string;
  priority: "low" | "medium" | "high";
  category: string;
  isActive: boolean;
  publishDate: Date;
  expiryDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
      maxlength: [5000, "Content cannot exceed 5000 characters"],
    },
    author: {
      type: String,
      required: [true, "Author is required"],
      trim: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    publishDate: {
      type: Date,
      default: Date.now,
    },
    expiryDate: {
      type: Date,
      validate: {
        validator: function (this: IAnnouncement, value: Date) {
          return !value || value > this.publishDate;
        },
        message: "Expiry date must be after publish date",
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
AnnouncementSchema.index({ publishDate: -1, priority: 1 });
AnnouncementSchema.index({ category: 1, isActive: 1 });

export default mongoose.model<IAnnouncement>(
  "Announcement",
  AnnouncementSchema
);
