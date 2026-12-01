import mongoose, { Document, Schema } from 'mongoose';

export type StudentStatus = 'active' | 'on-leave' | 'graduated' | 'suspended';

export interface IStudent extends Document {
  studentId: string;
  name: string;
  email: string;
  phone?: string;
  department: string;
  semester: number;
  gpa: number;
  status: StudentStatus;
  enrolledDate: string;
  notes?: string;
  userId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    gpa: {
      type: Number,
      required: true,
      min: 0,
      max: 4.0,
      default: 0,
    },
    status: {
      type: String,
      enum: ['active', 'on-leave', 'graduated', 'suspended'],
      default: 'active',
    },
    enrolledDate: {
      type: String,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

export const StudentModel =
  (mongoose.models.Student as mongoose.Model<IStudent>) ||
  mongoose.model<IStudent>('Student', studentSchema);
