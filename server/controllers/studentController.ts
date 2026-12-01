import { Request, Response } from 'express';
import { store } from '../data/store.ts';
import { StudentStatus } from '../models/Student.ts';

const VALID_STATUSES: StudentStatus[] = ['active', 'on-leave', 'graduated', 'suspended'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isString(val: unknown): val is string {
  return typeof val === 'string';
}

export const createStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      studentId,
      name,
      email,
      phone,
      department,
      semester,
      gpa,
      status,
      enrolledDate,
      notes,
    } = req.body ?? {};

    if (!isString(name) || !name.trim() || !isString(email) || !email.trim() || !isString(department) || !department.trim()) {
      res.status(400).json({
        success: false,
        message: 'Name, email, and department are required',
      });
      return;
    }

    if (!EMAIL_RE.test(email.trim())) {
      res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
      });
      return;
    }

    const parsedSemester = Number(semester);
    if (!Number.isInteger(parsedSemester) || parsedSemester < 1 || parsedSemester > 12) {
      res.status(400).json({
        success: false,
        message: 'Semester must be an integer between 1 and 12',
      });
      return;
    }

    const parsedGpa = gpa === undefined || gpa === '' ? 0 : Number(gpa);
    if (!Number.isFinite(parsedGpa) || parsedGpa < 0 || parsedGpa > 4.0) {
      res.status(400).json({
        success: false,
        message: 'GPA must be a number between 0.00 and 4.00',
      });
      return;
    }

    if (status !== undefined && (!isString(status) || !VALID_STATUSES.includes(status as StudentStatus))) {
      res.status(400).json({
        success: false,
        message: 'Invalid student status',
      });
      return;
    }

    const student = await store.createStudent({
      studentId: isString(studentId) ? studentId : undefined,
      name,
      email,
      phone: isString(phone) ? phone : '',
      department,
      semester: parsedSemester,
      gpa: Number(parsedGpa.toFixed(2)),
      status: (status as StudentStatus) || 'active',
      enrolledDate: isString(enrolledDate) ? enrolledDate : undefined,
      notes: isString(notes) ? notes : '',
    });

    res.status(201).json({
      success: true,
      message: 'Student record created successfully',
      student,
    });
  } catch (error) {
    const err = error as Error & { code?: number };
    if (err.code === 11000) {
      res.status(409).json({
        success: false,
        message: err.message || 'Duplicate student email or ID',
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to create student record',
    });
  }
};

export const getStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;
    const department =
      typeof req.query.department === 'string' ? req.query.department.trim() : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : undefined;

    const students = await store.getStudents({ search, department, status });

    res.json({
      success: true,
      total: students.length,
      students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch students',
    });
  }
};

export const getStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id || '');
    const student = await store.getStudentById(id);

    if (!student) {
      res.status(404).json({
        success: false,
        message: 'Student record not found',
      });
      return;
    }

    res.json({
      success: true,
      student,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: 'Invalid Student ID',
    });
  }
};

export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id || '');
    const body = req.body ?? {};
    const updates: Record<string, unknown> = {};

    if (body.studentId !== undefined) {
      if (!isString(body.studentId) || !body.studentId.trim()) {
        res.status(400).json({ success: false, message: 'Invalid studentId' });
        return;
      }
      updates.studentId = body.studentId.trim();
    }
    if (body.name !== undefined) {
      if (!isString(body.name) || !body.name.trim()) {
        res.status(400).json({ success: false, message: 'Name cannot be empty' });
        return;
      }
      updates.name = body.name.trim();
    }
    if (body.email !== undefined) {
      if (!isString(body.email) || !EMAIL_RE.test(body.email.trim())) {
        res.status(400).json({ success: false, message: 'Valid email is required' });
        return;
      }
      updates.email = body.email.trim().toLowerCase();
    }
    if (body.phone !== undefined) {
      if (!isString(body.phone)) {
        res.status(400).json({ success: false, message: 'Invalid phone number' });
        return;
      }
      updates.phone = body.phone.trim();
    }
    if (body.department !== undefined) {
      if (!isString(body.department) || !body.department.trim()) {
        res.status(400).json({ success: false, message: 'Department cannot be empty' });
        return;
      }
      updates.department = body.department.trim();
    }
    if (body.semester !== undefined) {
      const sem = Number(body.semester);
      if (!Number.isInteger(sem) || sem < 1 || sem > 12) {
        res.status(400).json({ success: false, message: 'Semester must be between 1 and 12' });
        return;
      }
      updates.semester = sem;
    }
    if (body.gpa !== undefined) {
      const parsedGpa = Number(body.gpa);
      if (!Number.isFinite(parsedGpa) || parsedGpa < 0 || parsedGpa > 4.0) {
        res.status(400).json({ success: false, message: 'GPA must be between 0.00 and 4.00' });
        return;
      }
      updates.gpa = Number(parsedGpa.toFixed(2));
    }
    if (body.status !== undefined) {
      if (!isString(body.status) || !VALID_STATUSES.includes(body.status as StudentStatus)) {
        res.status(400).json({ success: false, message: 'Invalid status' });
        return;
      }
      updates.status = body.status;
    }
    if (body.enrolledDate !== undefined) {
      if (!isString(body.enrolledDate) || !body.enrolledDate.trim()) {
        res.status(400).json({ success: false, message: 'Invalid enrolledDate' });
        return;
      }
      updates.enrolledDate = body.enrolledDate.trim();
    }
    if (body.notes !== undefined) {
      if (!isString(body.notes)) {
        res.status(400).json({ success: false, message: 'Invalid notes' });
        return;
      }
      updates.notes = body.notes.trim();
    }

    const updated = await store.updateStudent(id, updates);

    if (!updated) {
      res.status(404).json({
        success: false,
        message: 'Student record not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Student record updated successfully',
      student: updated,
    });
  } catch (error) {
    const err = error as Error & { code?: number };
    if (err.code === 11000) {
      res.status(409).json({
        success: false,
        message: err.message || 'Duplicate student email or ID',
      });
      return;
    }
    res.status(400).json({
      success: false,
      message: err.message || 'Failed to update student record',
    });
  }
};

export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id || '');
    const deleted = await store.deleteStudent(id);

    if (!deleted) {
      res.status(404).json({
        success: false,
        message: 'Student record not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Student record deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to delete student record',
    });
  }
};
