import React from 'react';
import { X, BookOpen } from 'lucide-react';
import { AuthUser, CourseRecord } from '../types';

interface SyllabusModalProps {
  course: CourseRecord;
  user: AuthUser | null;
  isEnrolled: boolean;
  enrolling: boolean;
  onClose: () => void;
  onEnroll: (courseId: string) => void;
}

export const SyllabusModal: React.FC<SyllabusModalProps> = ({
  course,
  user,
  isEnrolled,
  enrolling,
  onClose,
  onEnroll,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="syllabus-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              {course.code && <span className="font-mono font-medium text-slate-700">{course.code}</span>}
              {course.code && <span aria-hidden="true">·</span>}
              <span>{course.department}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{course.credits} Credits</span>
              <span aria-hidden="true">·</span>
              <span>{course.duration}</span>
            </div>
            <h2
              id="syllabus-modal-title"
              className="mt-1 font-display text-lg font-semibold text-slate-900"
            >
              {course.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close syllabus"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Instructor</p>
            <p className="mt-0.5 text-sm font-medium text-slate-900">{course.instructor}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Overview</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">{course.description}</p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="mb-3 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-slate-500" />
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Course Syllabus
              </h3>
            </div>

            {course.syllabus.length === 0 ? (
              <p className="text-sm text-slate-500">No weekly syllabus modules listed yet.</p>
            ) : (
              <div className="divide-y divide-slate-200 rounded-md border border-slate-200">
                {course.syllabus.map((item, idx) => (
                  <div key={idx} className="px-4 py-3">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-semibold tabular-nums text-blue-900">
                        Week {item.week}
                      </span>
                      <span className="text-sm font-medium text-slate-900">{item.topic}</span>
                    </div>
                    {item.description && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          {(!user || user.role === 'student') && (
            <button
              type="button"
              disabled={isEnrolled || enrolling}
              onClick={() => onEnroll(course._id)}
              className="whitespace-nowrap rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-600"
            >
              {isEnrolled ? 'Enrolled' : enrolling ? 'Enrolling...' : 'Enroll in Course'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
