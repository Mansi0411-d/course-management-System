import { Response } from 'express';
import { store } from '../data/store.ts';
import { AuthenticatedRequest } from '../middleware/authMiddleware.ts';
import { EnrollmentStatus } from '../models/Enrollment.ts';

export const enrollCourse = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'student') {
      res.status(403).json({
        success: false,
        message: 'Only students can enroll',
      });
      return;
    }

    const { courseId } = req.body ?? {};
    if (typeof courseId !== 'string' || !courseId.trim()) {
      res.status(400).json({
        success: false,
        message: 'Course ID is required',
      });
      return;
    }

    const course = await store.getCourseById(courseId.trim());
    if (!course) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      });
      return;
    }

    const enrollment = await store.createEnrollment(req.user._id, course._id);

    res.status(201).json({
      success: true,
      message: 'Course enrollment successful',
      enrollment,
    });
  } catch (error) {
    const err = error as Error & { code?: number };
    if (err.code === 11000) {
      res.status(409).json({
        success: false,
        message: 'Already enrolled in this course',
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: err.message || 'Enrollment failed',
    });
  }
};

export const getEnrollments = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Please login first' });
      return;
    }

    const studentFilter = req.user.role === 'admin' ? undefined : req.user._id;
    const enrollments = await store.getEnrollments(studentFilter);

    res.json({
      success: true,
      total: enrollments.length,
      enrollments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch enrollments',
    });
  }
};

export const cancelEnrollment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Please login first' });
      return;
    }

    const cancelled = await store.cancelEnrollment(
      String(req.params.id || ''),
      req.user._id
    );

    if (!cancelled) {
      res.status(404).json({
        success: false,
        message: 'Active enrollment not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Enrollment cancelled successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to cancel enrollment',
    });
  }
};

export const updateEnrollmentStatus = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { status } = req.body ?? {};
    const valid: EnrollmentStatus[] = ['enrolled', 'completed', 'cancelled'];
    if (typeof status !== 'string' || !valid.includes(status as EnrollmentStatus)) {
      res.status(400).json({ success: false, message: 'Invalid enrollment status' });
      return;
    }

    const updated = await store.updateEnrollmentStatus(
      String(req.params.id || ''),
      status as EnrollmentStatus
    );

    if (!updated) {
      res.status(404).json({ success: false, message: 'Enrollment not found' });
      return;
    }

    res.json({
      success: true,
      message: 'Enrollment status updated',
      enrollment: updated,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to update enrollment',
    });
  }
};
