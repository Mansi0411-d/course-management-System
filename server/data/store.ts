import crypto from 'crypto';
import mongoose from 'mongoose';
import { env } from '../config/env.ts';
import { UserModel } from '../models/User.ts';
import { StudentModel, StudentStatus } from '../models/Student.ts';
import { CourseModel, ISyllabusItem } from '../models/Course.ts';
import { EnrollmentModel, EnrollmentStatus } from '../models/Enrollment.ts';

export interface UserRecord {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: 'student' | 'admin';
  createdAt: string;
  updatedAt: string;
}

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
  userId?: string;
  createdAt: string;
  updatedAt: string;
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
  syllabus: ISyllabusItem[];
  createdAt: string;
  updatedAt: string;
}

export interface EnrollmentRecord {
  _id: string;
  student: string | { _id: string; name: string; email: string };
  course: string | { _id: string; code?: string; title: string; credits: number; instructor: string };
  status: EnrollmentStatus;
  createdAt: string;
  updatedAt: string;
}

function makeId(): string {
  return crypto.randomBytes(12).toString('hex');
}

const INITIAL_COURSES: Omit<CourseRecord, '_id' | 'createdAt' | 'updatedAt'>[] = [
  {
    code: 'CS-301',
    title: 'Distributed Systems & Cloud Architecture',
    description:
      'Design fault-tolerant services, consensus protocols, replication strategies, and containerized microservices at scale.',
    instructor: 'Dr. Elena Rostova',
    department: 'Computer Science',
    credits: 4,
    duration: '12 Weeks',
    syllabus: [
      { week: 1, topic: 'Logical Clocks & Consistency', description: 'Lamport timestamps, vector clocks, and linearizability.' },
      { week: 2, topic: 'Consensus Protocols', description: 'Raft leader election, log replication, and safety guarantees.' },
      { week: 3, topic: 'Sharding & Partitioning', description: 'Consistent hashing, range splits, and hot-key mitigation.' },
    ],
  },
  {
    code: 'DS-210',
    title: 'Applied Statistical Modeling',
    description:
      'Regression inference, generalized linear models, Bayesian estimation, and experimental design for empirical datasets.',
    instructor: 'Prof. Marcus Vance',
    department: 'Data Science',
    credits: 3,
    duration: '10 Weeks',
    syllabus: [
      { week: 1, topic: 'Ordinary Least Squares', description: 'Gauss-Markov assumptions, diagnostics, and multicollinearity.' },
      { week: 2, topic: 'Logistic & Poisson Models', description: 'Maximum likelihood estimation and odds-ratio interpretation.' },
    ],
  },
  {
    code: 'SE-405',
    title: 'Secure Backend Engineering & APIs',
    description:
      'Authentication architecture, JWT verification, role-based access control, input validation, and relational/document persistence.',
    instructor: 'Dr. Priya Nair',
    department: 'Software Engineering',
    credits: 4,
    duration: '12 Weeks',
    syllabus: [
      { week: 1, topic: 'Stateless Token Design', description: 'JWT signing, expiration policies, and bearer header transport.' },
      { week: 2, topic: 'Access Control & Injection Defense', description: 'RBAC middleware, parameterized queries, and schema validation.' },
    ],
  },
  {
    code: 'EE-240',
    title: 'Embedded Control & Real-Time Systems',
    description:
      'Deterministic scheduling, hardware-software co-design, interrupt handling, and PID control loops on microcontrollers.',
    instructor: 'Prof. Henrik Lindqvist',
    department: 'Electrical Engineering',
    credits: 3,
    duration: '10 Weeks',
    syllabus: [
      { week: 1, topic: 'RTOS Task Scheduling', description: 'Rate monotonic and earliest-deadline-first scheduling.' },
      { week: 2, topic: 'Closed-Loop Feedback', description: 'Discrete PID tuning and sensor noise filtering.' },
    ],
  },
  {
    code: 'BA-315',
    title: 'Operations Research & Optimization',
    description:
      'Linear programming, network flows, integer optimization, and supply chain capacity planning.',
    instructor: 'Dr. Claire Beaumont',
    department: 'Business Analytics',
    credits: 3,
    duration: '8 Weeks',
    syllabus: [
      { week: 1, topic: 'Simplex & Duality', description: 'Primal-dual formulations and shadow price interpretation.' },
      { week: 2, topic: 'Mixed-Integer Models', description: 'Branch-and-bound heuristics for facility location.' },
    ],
  },
];

const INITIAL_STUDENTS: Omit<StudentRecord, '_id' | 'createdAt' | 'updatedAt'>[] = [
  {
    studentId: 'STU-2026-001',
    name: 'Aarav Kulkarni',
    email: 'aarav.kulkarni@meridian.edu',
    phone: '+1 (415) 555-0142',
    department: 'Computer Science',
    semester: 6,
    gpa: 3.84,
    status: 'active',
    enrolledDate: '2024-08-26',
    notes: 'Honors track in distributed systems.',
  },
  {
    studentId: 'STU-2026-002',
    name: 'Maya Lin',
    email: 'maya.lin@meridian.edu',
    phone: '+1 (415) 555-0188',
    department: 'Data Science',
    semester: 4,
    gpa: 3.92,
    status: 'active',
    enrolledDate: '2025-01-13',
    notes: 'Undergraduate research assistant in statistical modeling.',
  },
  {
    studentId: 'STU-2026-003',
    name: 'Daniel Okafor',
    email: 'daniel.okafor@meridian.edu',
    phone: '+1 (415) 555-0171',
    department: 'Software Engineering',
    semester: 5,
    gpa: 3.61,
    status: 'active',
    enrolledDate: '2024-08-26',
    notes: 'Focus on backend API security and cloud infrastructure.',
  },
  {
    studentId: 'STU-2026-004',
    name: 'Sofia Morales',
    email: 'sofia.morales@meridian.edu',
    phone: '+1 (415) 555-0123',
    department: 'Electrical Engineering',
    semester: 7,
    gpa: 3.45,
    status: 'on-leave',
    enrolledDate: '2023-08-28',
    notes: 'Co-op semester internship at robotics lab.',
  },
  {
    studentId: 'STU-2026-005',
    name: 'Liam Gallagher',
    email: 'liam.gallagher@meridian.edu',
    phone: '+1 (415) 555-0195',
    department: 'Business Analytics',
    semester: 8,
    gpa: 3.77,
    status: 'graduated',
    enrolledDate: '2022-08-29',
    notes: 'Completed capstone in supply chain optimization.',
  },
];

class DataStore {
  private mode: 'mongodb' | 'memory' = 'memory';
  private users: UserRecord[] = [];
  private students: StudentRecord[] = [];
  private courses: CourseRecord[] = [];
  private enrollments: EnrollmentRecord[] = [];
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;

    if (env.MONGO_URI) {
      try {
        await mongoose.connect(env.MONGO_URI, {
          serverSelectionTimeoutMS: 5000,
        });
        this.mode = 'mongodb';
        await this.seedMongoCatalogIfEmpty();
        this.initialized = true;
        console.log('Connected to MongoDB');
        return;
      } catch (err) {
        console.warn(
          'MongoDB connection failed, falling back to in-memory store:',
          err instanceof Error ? err.message : String(err)
        );
      }
    }

    this.mode = 'memory';
    const now = new Date().toISOString();
    this.courses = INITIAL_COURSES.map((c) => ({
      ...c,
      _id: makeId(),
      createdAt: now,
      updatedAt: now,
    }));
    this.students = INITIAL_STUDENTS.map((s) => ({
      ...s,
      _id: makeId(),
      createdAt: now,
      updatedAt: now,
    }));
    this.initialized = true;
    console.log('Running with in-memory data store (configure MONGO_URI for MongoDB)');
  }

  private async seedMongoCatalogIfEmpty(): Promise<void> {
    const courseCount = await CourseModel.countDocuments();
    if (courseCount === 0) {
      await CourseModel.insertMany(INITIAL_COURSES);
    }
    const studentCount = await StudentModel.countDocuments();
    if (studentCount === 0) {
      await StudentModel.insertMany(INITIAL_STUDENTS);
    }
  }

  getStorageMode(): 'mongodb' | 'memory' {
    return this.mode;
  }

  // --- USERS ---
  async hasAnyAdmin(): Promise<boolean> {
    if (this.mode === 'mongodb') {
      const count = await UserModel.countDocuments({ role: 'admin' });
      return count > 0;
    }
    return this.users.some((u) => u.role === 'admin');
  }

  async findUserByEmail(email: string, includePassword = false): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    if (this.mode === 'mongodb') {
      const query = UserModel.findOne({ email: normalized });
      if (includePassword) query.select('+password');
      const doc = await query.lean();
      if (!doc) return null;
      return {
        _id: String(doc._id),
        name: doc.name,
        email: doc.email,
        password: includePassword ? doc.password : undefined,
        role: doc.role,
        createdAt: new Date(doc.createdAt).toISOString(),
        updatedAt: new Date(doc.updatedAt).toISOString(),
      };
    }

    const user = this.users.find((u) => u.email === normalized);
    if (!user) return null;
    return includePassword
      ? { ...user }
      : { ...user, password: undefined };
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await UserModel.findById(id).lean();
      if (!doc) return null;
      return {
        _id: String(doc._id),
        name: doc.name,
        email: doc.email,
        role: doc.role,
        createdAt: new Date(doc.createdAt).toISOString(),
        updatedAt: new Date(doc.updatedAt).toISOString(),
      };
    }
    const user = this.users.find((u) => u._id === id);
    if (!user) return null;
    return { ...user, password: undefined };
  }

  async createUser(input: {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'admin';
  }): Promise<UserRecord> {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (this.mode === 'mongodb') {
      const doc = await UserModel.create({
        name: input.name.trim(),
        email: normalizedEmail,
        password: input.password,
        role: input.role,
      });
      return {
        _id: String(doc._id),
        name: doc.name,
        email: doc.email,
        role: doc.role,
        createdAt: new Date(doc.createdAt).toISOString(),
        updatedAt: new Date(doc.updatedAt).toISOString(),
      };
    }

    if (this.users.some((u) => u.email === normalizedEmail)) {
      const err = new Error('Email already registered') as Error & { code?: number };
      err.code = 11000;
      throw err;
    }

    const now = new Date().toISOString();
    const record: UserRecord = {
      _id: makeId(),
      name: input.name.trim(),
      email: normalizedEmail,
      password: input.password,
      role: input.role,
      createdAt: now,
      updatedAt: now,
    };
    this.users.push(record);
    return { ...record, password: undefined };
  }

  // --- STUDENTS (Admin CRUD) ---
  async getStudents(filters?: {
    search?: string;
    department?: string;
    status?: string;
  }): Promise<StudentRecord[]> {
    if (this.mode === 'mongodb') {
      const query: Record<string, unknown> = {};
      if (filters?.department && filters.department !== 'all') {
        query.department = filters.department;
      }
      if (filters?.status && filters.status !== 'all') {
        query.status = filters.status;
      }
      const docs = await StudentModel.find(query).sort({ createdAt: -1 }).lean();
      let mapped: StudentRecord[] = docs.map((d) => ({
        _id: String(d._id),
        studentId: d.studentId,
        name: d.name,
        email: d.email,
        phone: d.phone || '',
        department: d.department,
        semester: d.semester,
        gpa: d.gpa,
        status: d.status,
        enrolledDate: d.enrolledDate,
        notes: d.notes || '',
        userId: d.userId ? String(d.userId) : undefined,
        createdAt: new Date(d.createdAt).toISOString(),
        updatedAt: new Date(d.updatedAt).toISOString(),
      }));
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        mapped = mapped.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q) ||
            s.studentId.toLowerCase().includes(q) ||
            s.department.toLowerCase().includes(q)
        );
      }
      return mapped;
    }

    let list = [...this.students];
    if (filters?.department && filters.department !== 'all') {
      list = list.filter((s) => s.department === filters.department);
    }
    if (filters?.status && filters.status !== 'all') {
      list = list.filter((s) => s.status === filters.status);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.studentId.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getStudentById(id: string): Promise<StudentRecord | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const d = await StudentModel.findById(id).lean();
      if (!d) return null;
      return {
        _id: String(d._id),
        studentId: d.studentId,
        name: d.name,
        email: d.email,
        phone: d.phone || '',
        department: d.department,
        semester: d.semester,
        gpa: d.gpa,
        status: d.status,
        enrolledDate: d.enrolledDate,
        notes: d.notes || '',
        userId: d.userId ? String(d.userId) : undefined,
        createdAt: new Date(d.createdAt).toISOString(),
        updatedAt: new Date(d.updatedAt).toISOString(),
      };
    }
    return this.students.find((s) => s._id === id) || null;
  }

  async createStudent(input: {
    studentId?: string;
    name: string;
    email: string;
    phone?: string;
    department: string;
    semester: number;
    gpa?: number;
    status?: StudentStatus;
    enrolledDate?: string;
    notes?: string;
  }): Promise<StudentRecord> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const generatedId =
      input.studentId?.trim() ||
      `STU-2026-${String(Math.floor(100 + Math.random() * 900))}`;
    const enrolledDate =
      input.enrolledDate?.trim() || new Date().toISOString().slice(0, 10);

    if (this.mode === 'mongodb') {
      const existing = await StudentModel.findOne({
        $or: [{ email: normalizedEmail }, { studentId: generatedId }],
      }).lean();
      if (existing) {
        const err = new Error('Student with this email or student ID already exists') as Error & {
          code?: number;
        };
        err.code = 11000;
        throw err;
      }
      const d = await StudentModel.create({
        studentId: generatedId,
        name: input.name.trim(),
        email: normalizedEmail,
        phone: input.phone?.trim() || '',
        department: input.department.trim(),
        semester: input.semester,
        gpa: input.gpa ?? 0,
        status: input.status || 'active',
        enrolledDate,
        notes: input.notes?.trim() || '',
      });
      return {
        _id: String(d._id),
        studentId: d.studentId,
        name: d.name,
        email: d.email,
        phone: d.phone || '',
        department: d.department,
        semester: d.semester,
        gpa: d.gpa,
        status: d.status,
        enrolledDate: d.enrolledDate,
        notes: d.notes || '',
        createdAt: new Date(d.createdAt).toISOString(),
        updatedAt: new Date(d.updatedAt).toISOString(),
      };
    }

    if (
      this.students.some(
        (s) => s.email === normalizedEmail || s.studentId === generatedId
      )
    ) {
      const err = new Error('Student with this email or student ID already exists') as Error & {
        code?: number;
      };
      err.code = 11000;
      throw err;
    }

    const now = new Date().toISOString();
    const record: StudentRecord = {
      _id: makeId(),
      studentId: generatedId,
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone?.trim() || '',
      department: input.department.trim(),
      semester: input.semester,
      gpa: input.gpa ?? 0,
      status: input.status || 'active',
      enrolledDate,
      notes: input.notes?.trim() || '',
      createdAt: now,
      updatedAt: now,
    };
    this.students.unshift(record);
    return record;
  }

  async updateStudent(
    id: string,
    updates: Partial<{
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
    }>
  ): Promise<StudentRecord | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const d = await StudentModel.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      }).lean();
      if (!d) return null;
      return {
        _id: String(d._id),
        studentId: d.studentId,
        name: d.name,
        email: d.email,
        phone: d.phone || '',
        department: d.department,
        semester: d.semester,
        gpa: d.gpa,
        status: d.status,
        enrolledDate: d.enrolledDate,
        notes: d.notes || '',
        createdAt: new Date(d.createdAt).toISOString(),
        updatedAt: new Date(d.updatedAt).toISOString(),
      };
    }

    const idx = this.students.findIndex((s) => s._id === id);
    if (idx === -1) return null;
    const current = this.students[idx];

    if (
      updates.email &&
      this.students.some(
        (s) => s._id !== id && s.email === updates.email!.trim().toLowerCase()
      )
    ) {
      const err = new Error('Another student already uses this email') as Error & {
        code?: number;
      };
      err.code = 11000;
      throw err;
    }

    const updated: StudentRecord = {
      ...current,
      ...updates,
      email: updates.email ? updates.email.trim().toLowerCase() : current.email,
      updatedAt: new Date().toISOString(),
    };
    this.students[idx] = updated;
    return updated;
  }

  async deleteStudent(id: string): Promise<boolean> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return false;
      const d = await StudentModel.findByIdAndDelete(id).lean();
      return Boolean(d);
    }
    const idx = this.students.findIndex((s) => s._id === id);
    if (idx === -1) return false;
    this.students.splice(idx, 1);
    return true;
  }

  // --- COURSES ---
  async getCourses(): Promise<CourseRecord[]> {
    if (this.mode === 'mongodb') {
      const docs = await CourseModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => ({
        _id: String(d._id),
        code: d.code || '',
        title: d.title,
        description: d.description,
        instructor: d.instructor,
        department: d.department || 'General Studies',
        credits: d.credits,
        duration: d.duration,
        syllabus: (d.syllabus || []).map((s) => ({
          week: s.week,
          topic: s.topic,
          description: s.description,
        })),
        createdAt: new Date(d.createdAt).toISOString(),
        updatedAt: new Date(d.updatedAt).toISOString(),
      }));
    }
    return [...this.courses].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getCourseById(id: string): Promise<CourseRecord | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const d = await CourseModel.findById(id).lean();
      if (!d) return null;
      return {
        _id: String(d._id),
        code: d.code || '',
        title: d.title,
        description: d.description,
        instructor: d.instructor,
        department: d.department || 'General Studies',
        credits: d.credits,
        duration: d.duration,
        syllabus: (d.syllabus || []).map((s) => ({
          week: s.week,
          topic: s.topic,
          description: s.description,
        })),
        createdAt: new Date(d.createdAt).toISOString(),
        updatedAt: new Date(d.updatedAt).toISOString(),
      };
    }
    return this.courses.find((c) => c._id === id) || null;
  }

  async createCourse(input: {
    code?: string;
    title: string;
    description: string;
    instructor: string;
    department?: string;
    credits: number;
    duration: string;
    syllabus?: ISyllabusItem[];
  }): Promise<CourseRecord> {
    if (this.mode === 'mongodb') {
      const d = await CourseModel.create({
        code: input.code?.trim() || '',
        title: input.title.trim(),
        description: input.description.trim(),
        instructor: input.instructor.trim(),
        department: input.department?.trim() || 'General Studies',
        credits: input.credits,
        duration: input.duration.trim(),
        syllabus: input.syllabus || [],
      });
      return {
        _id: String(d._id),
        code: d.code || '',
        title: d.title,
        description: d.description,
        instructor: d.instructor,
        department: d.department || 'General Studies',
        credits: d.credits,
        duration: d.duration,
        syllabus: d.syllabus || [],
        createdAt: new Date(d.createdAt).toISOString(),
        updatedAt: new Date(d.updatedAt).toISOString(),
      };
    }

    const now = new Date().toISOString();
    const record: CourseRecord = {
      _id: makeId(),
      code: input.code?.trim() || '',
      title: input.title.trim(),
      description: input.description.trim(),
      instructor: input.instructor.trim(),
      department: input.department?.trim() || 'General Studies',
      credits: input.credits,
      duration: input.duration.trim(),
      syllabus: input.syllabus || [],
      createdAt: now,
      updatedAt: now,
    };
    this.courses.unshift(record);
    return record;
  }

  async updateCourse(
    id: string,
    updates: Partial<Omit<CourseRecord, '_id' | 'createdAt' | 'updatedAt'>>
  ): Promise<CourseRecord | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const d = await CourseModel.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      }).lean();
      if (!d) return null;
      return {
        _id: String(d._id),
        code: d.code || '',
        title: d.title,
        description: d.description,
        instructor: d.instructor,
        department: d.department || 'General Studies',
        credits: d.credits,
        duration: d.duration,
        syllabus: d.syllabus || [],
        createdAt: new Date(d.createdAt).toISOString(),
        updatedAt: new Date(d.updatedAt).toISOString(),
      };
    }

    const idx = this.courses.findIndex((c) => c._id === id);
    if (idx === -1) return null;
    const updated: CourseRecord = {
      ...this.courses[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.courses[idx] = updated;
    return updated;
  }

  async deleteCourse(id: string): Promise<boolean> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return false;
      const d = await CourseModel.findByIdAndDelete(id).lean();
      if (!d) return false;
      await EnrollmentModel.deleteMany({ course: id });
      return true;
    }
    const idx = this.courses.findIndex((c) => c._id === id);
    if (idx === -1) return false;
    this.courses.splice(idx, 1);
    this.enrollments = this.enrollments.filter((e) => {
      const cId = typeof e.course === 'string' ? e.course : e.course._id;
      return cId !== id;
    });
    return true;
  }

  // --- ENROLLMENTS ---
  async createEnrollment(studentUserId: string, courseId: string): Promise<EnrollmentRecord> {
    if (this.mode === 'mongodb') {
      const doc = await EnrollmentModel.create({
        student: studentUserId,
        course: courseId,
        status: 'enrolled',
      });
      return {
        _id: String(doc._id),
        student: String(doc.student),
        course: String(doc.course),
        status: doc.status,
        createdAt: new Date(doc.createdAt).toISOString(),
        updatedAt: new Date(doc.updatedAt).toISOString(),
      };
    }

    const existing = this.enrollments.find((e) => {
      const sId = typeof e.student === 'string' ? e.student : e.student._id;
      const cId = typeof e.course === 'string' ? e.course : e.course._id;
      return sId === studentUserId && cId === courseId;
    });
    if (existing) {
      const err = new Error('Already enrolled in this course') as Error & { code?: number };
      err.code = 11000;
      throw err;
    }

    const now = new Date().toISOString();
    const record: EnrollmentRecord = {
      _id: makeId(),
      student: studentUserId,
      course: courseId,
      status: 'enrolled',
      createdAt: now,
      updatedAt: now,
    };
    this.enrollments.unshift(record);
    return record;
  }

  async getEnrollments(studentUserId?: string): Promise<EnrollmentRecord[]> {
    if (this.mode === 'mongodb') {
      const filter = studentUserId ? { student: studentUserId } : {};
      const docs = await EnrollmentModel.find(filter)
        .populate('student', 'name email')
        .populate('course', 'code title credits instructor')
        .sort({ createdAt: -1 })
        .lean();

      return docs.map((d) => {
        const s = d.student as unknown as { _id: mongoose.Types.ObjectId; name: string; email: string } | null;
        const c = d.course as unknown as {
          _id: mongoose.Types.ObjectId;
          code?: string;
          title: string;
          credits: number;
          instructor: string;
        } | null;

        return {
          _id: String(d._id),
          student: s
            ? { _id: String(s._id), name: s.name, email: s.email }
            : String(d.student),
          course: c
            ? {
                _id: String(c._id),
                code: c.code || '',
                title: c.title,
                credits: c.credits,
                instructor: c.instructor,
              }
            : String(d.course),
          status: d.status,
          createdAt: new Date(d.createdAt).toISOString(),
          updatedAt: new Date(d.updatedAt).toISOString(),
        };
      });
    }

    const filtered = studentUserId
      ? this.enrollments.filter((e) => {
          const sId = typeof e.student === 'string' ? e.student : e.student._id;
          return sId === studentUserId;
        })
      : this.enrollments;

    return filtered.map((e) => {
      const sId = typeof e.student === 'string' ? e.student : e.student._id;
      const cId = typeof e.course === 'string' ? e.course : e.course._id;
      const user = this.users.find((u) => u._id === sId);
      const course = this.courses.find((c) => c._id === cId);
      return {
        ...e,
        student: user ? { _id: user._id, name: user.name, email: user.email } : sId,
        course: course
          ? {
              _id: course._id,
              code: course.code,
              title: course.title,
              credits: course.credits,
              instructor: course.instructor,
            }
          : cId,
      };
    });
  }

  async cancelEnrollment(enrollmentId: string, studentUserId: string): Promise<boolean> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(enrollmentId)) return false;
      const doc = await EnrollmentModel.findOne({
        _id: enrollmentId,
        student: studentUserId,
        status: 'enrolled',
      });
      if (!doc) return false;
      doc.status = 'cancelled';
      await doc.save();
      return true;
    }

    const record = this.enrollments.find((e) => {
      const sId = typeof e.student === 'string' ? e.student : e.student._id;
      return e._id === enrollmentId && sId === studentUserId && e.status === 'enrolled';
    });
    if (!record) return false;
    record.status = 'cancelled';
    record.updatedAt = new Date().toISOString();
    return true;
  }

  async updateEnrollmentStatus(
    enrollmentId: string,
    status: EnrollmentStatus
  ): Promise<EnrollmentRecord | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(enrollmentId)) return null;
      const doc = await EnrollmentModel.findByIdAndUpdate(
        enrollmentId,
        { status },
        { new: true }
      )
        .populate('student', 'name email')
        .populate('course', 'code title credits instructor')
        .lean();
      if (!doc) return null;
      const s = doc.student as unknown as { _id: mongoose.Types.ObjectId; name: string; email: string } | null;
      const c = doc.course as unknown as {
        _id: mongoose.Types.ObjectId;
        code?: string;
        title: string;
        credits: number;
        instructor: string;
      } | null;
      return {
        _id: String(doc._id),
        student: s ? { _id: String(s._id), name: s.name, email: s.email } : String(doc.student),
        course: c
          ? {
              _id: String(c._id),
              code: c.code || '',
              title: c.title,
              credits: c.credits,
              instructor: c.instructor,
            }
          : String(doc.course),
        status: doc.status,
        createdAt: new Date(doc.createdAt).toISOString(),
        updatedAt: new Date(doc.updatedAt).toISOString(),
      };
    }

    const record = this.enrollments.find((e) => e._id === enrollmentId);
    if (!record) return null;
    record.status = status;
    record.updatedAt = new Date().toISOString();
    return record;
  }
}

export const store = new DataStore();
