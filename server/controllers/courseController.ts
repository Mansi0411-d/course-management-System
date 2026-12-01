import { Request, Response } from 'express';
import { store } from '../data/store.ts';
import { ISyllabusItem } from '../models/Course.ts';

function isString(val: unknown): val is string {
  return typeof val === 'string';
}

function sanitizeSyllabus(raw: unknown): ISyllabusItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, idx) => ({
      week: Number.isFinite(Number(item.week)) ? Number(item.week) : idx + 1,
      topic: isString(item.topic) ? item.topic.trim() : '',
      description: isString(item.description) ? item.description.trim() : '',
    }))
    .filter((item) => item.topic.length > 0 || item.description.length > 0);
}

export const createCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { code, title, description, instructor, department, credits, duration, syllabus } =
      req.body ?? {};

    if (
      !isString(title) ||
      !title.trim() ||
      !isString(description) ||
      !description.trim() ||
      !isString(instructor) ||
      !instructor.trim() ||
      credits == null ||
      !isString(duration) ||
      !duration.trim()
    ) {
      res.status(400).json({
        success: false,
        message: 'Please fill all required fields',
      });
      return;
    }

    const parsedCredits = Number(credits);
    if (!Number.isFinite(parsedCredits) || parsedCredits < 1) {
      res.status(400).json({
        success: false,
        message: 'Credits must be at least 1',
      });
      return;
    }

    const course = await store.createCourse({
      code: isString(code) ? code.trim() : '',
      title: title.trim(),
      description: description.trim(),
      instructor: instructor.trim(),
      department: isString(department) && department.trim() ? department.trim() : 'General Studies',
      credits: parsedCredits,
      duration: duration.trim(),
      syllabus: sanitizeSyllabus(syllabus),
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to create course',
    });
  }
};

export const getCourses = async (_req: Request, res: Response): Promise<void> => {
  try {
    const courses = await store.getCourses();
    res.json({
      success: true,
      total: courses.length,
      courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch courses',
    });
  }
};

export const getCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const course = await store.getCourseById(String(req.params.id || ''));
    if (!course) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      });
      return;
    }

    res.json({
      success: true,
      course,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: 'Invalid Course ID',
    });
  }
};

export const updateCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body ?? {};
    const updates: Record<string, unknown> = {};

    if (body.code !== undefined && isString(body.code)) updates.code = body.code.trim();
    if (body.title !== undefined) {
      if (!isString(body.title) || !body.title.trim()) {
        res.status(400).json({ success: false, message: 'Title cannot be empty' });
        return;
      }
      updates.title = body.title.trim();
    }
    if (body.description !== undefined) {
      if (!isString(body.description) || !body.description.trim()) {
        res.status(400).json({ success: false, message: 'Description cannot be empty' });
        return;
      }
      updates.description = body.description.trim();
    }
    if (body.instructor !== undefined) {
      if (!isString(body.instructor) || !body.instructor.trim()) {
        res.status(400).json({ success: false, message: 'Instructor cannot be empty' });
        return;
      }
      updates.instructor = body.instructor.trim();
    }
    if (body.department !== undefined && isString(body.department)) {
      updates.department = body.department.trim();
    }
    if (body.credits !== undefined) {
      const parsedCredits = Number(body.credits);
      if (!Number.isFinite(parsedCredits) || parsedCredits < 1) {
        res.status(400).json({ success: false, message: 'Credits must be at least 1' });
        return;
      }
      updates.credits = parsedCredits;
    }
    if (body.duration !== undefined) {
      if (!isString(body.duration) || !body.duration.trim()) {
        res.status(400).json({ success: false, message: 'Duration cannot be empty' });
        return;
      }
      updates.duration = body.duration.trim();
    }
    if (body.syllabus !== undefined) {
      updates.syllabus = sanitizeSyllabus(body.syllabus);
    }

    const course = await store.updateCourse(String(req.params.id || ''), updates);
    if (!course) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Course updated successfully',
      course,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to update course',
    });
  }
};

export const deleteCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const deleted = await store.deleteCourse(String(req.params.id || ''));
    if (!deleted) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to delete course',
    });
  }
};
