export type UserRole = 'student' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AdminStatus {
  adminClaimed: boolean;
  envAdminConfigured: boolean;
  storageMode: 'mongodb' | 'memory';
}

export type StudentStatus = 'active' | 'on-leave' | 'graduated' | 'suspended';

export interface StudentRecord {
  _id: string;
  studentId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  semester: number;
  gpa: number;
  status: StudentStatus;
  enrolledDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SyllabusItem {
  week: number;
  topic: string;
  description: string;
}

export interface CourseRecord {
  _id: string;
  code: string;
  title: string;
  description: string;
  instructor: string;
  department: string;
  credits: number;
  duration: string;
  syllabus: SyllabusItem[];
  createdAt: string;
  updatedAt: string;
}

export type EnrollmentStatus = 'enrolled' | 'completed' | 'cancelled';

export interface EnrollmentRecord {
  _id: string;
  student: string | { _id: string; name: string; email: string };
  course:
    | string
    | { _id: string; code?: string; title: string; credits: number; instructor: string };
  status: EnrollmentStatus;
  createdAt: string;
  updatedAt: string;
}
