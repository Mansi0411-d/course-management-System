import mongoose, { Document, Schema } from 'mongoose';

export interface ISyllabusItem {
  week: number;
  topic: string;
  description: string;
}

export interface ICourse extends Document {
  code?: string;
  title: string;
  description: string;
  instructor: string;
  department?: string;
  credits: number;
  duration: string;
  syllabus: ISyllabusItem[];
  createdAt: Date;
  updatedAt: Date;
}

const courseSchema = new Schema<ICourse>(
  {
    code: {
      type: String,
      trim: true,
      default: '',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    instructor: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'General Studies',
    },
    credits: {
      type: Number,
      required: true,
      min: 1,
    },
    duration: {
      type: String,
      required: true,
    },
    syllabus: [
      {
        week: Number,
        topic: String,
        description: String,
      },
    ],
  },
  { timestamps: true }
);

export const CourseModel =
  (mongoose.models.Course as mongoose.Model<ICourse>) ||
  mongoose.model<ICourse>('Course', courseSchema);
