import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { CourseRecord, SyllabusItem } from '../types';

interface CourseModalProps {
  course?: CourseRecord | null;
  onClose: () => void;
  onSave: (payload: {
    code: string;
    title: string;
    description: string;
    instructor: string;
    department: string;
    credits: number;
    duration: string;
    syllabus: SyllabusItem[];
  }) => Promise<void>;
}

export const CourseModal: React.FC<CourseModalProps> = ({ course, onClose, onSave }) => {
  const [code, setCode] = useState(course?.code || '');
  const [title, setTitle] = useState(course?.title || '');
  const [department, setDepartment] = useState(course?.department || 'Computer Science');
  const [instructor, setInstructor] = useState(course?.instructor || '');
  const [credits, setCredits] = useState(String(course?.credits ?? 3));
  const [duration, setDuration] = useState(course?.duration || '12 Weeks');
  const [description, setDescription] = useState(course?.description || '');
  const [syllabus, setSyllabus] = useState<SyllabusItem[]>(
    course?.syllabus?.length
      ? course.syllabus
      : [{ week: 1, topic: '', description: '' }]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addWeek = () => {
    setSyllabus((prev) => [
      ...prev,
      { week: prev.length + 1, topic: '', description: '' },
    ]);
  };

  const removeWeek = (idx: number) => {
    setSyllabus((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateWeek = (idx: number, field: keyof SyllabusItem, value: string | number) => {
    setSyllabus((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onSave({
        code: code.trim(),
        title: title.trim(),
        description: description.trim(),
        instructor: instructor.trim(),
        department: department.trim(),
        credits: Number(credits),
        duration: duration.trim(),
        syllabus: syllabus.filter((s) => s.topic.trim() || s.description.trim()),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="course-modal-title" className="font-display text-lg font-semibold text-slate-900">
            {course ? `Edit Course · ${course.code || course.title}` : 'Create New Course'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="crs-code" className="mb-1.5 block text-xs font-medium text-slate-700">
                Course Code
              </label>
              <input
                id="crs-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="CS-410"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="crs-title" className="mb-1.5 block text-xs font-medium text-slate-700">
                Course Title
              </label>
              <input
                id="crs-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Database Internals"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="crs-inst" className="mb-1.5 block text-xs font-medium text-slate-700">
                Instructor
              </label>
              <input
                id="crs-inst"
                type="text"
                required
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                placeholder="Dr. Elena Rostova"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>

            <div>
              <label htmlFor="crs-dept" className="mb-1.5 block text-xs font-medium text-slate-700">
                Department
              </label>
              <input
                id="crs-dept"
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="crs-credits" className="mb-1.5 block text-xs font-medium text-slate-700">
                Credits
              </label>
              <input
                id="crs-credits"
                type="number"
                required
                min={1}
                max={10}
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>

            <div>
              <label htmlFor="crs-dur" className="mb-1.5 block text-xs font-medium text-slate-700">
                Duration
              </label>
              <input
                id="crs-dur"
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="12 Weeks"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>
          </div>

          <div>
            <label htmlFor="crs-desc" className="mb-1.5 block text-xs font-medium text-slate-700">
              Course Description
            </label>
            <textarea
              id="crs-desc"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            />
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">Weekly Syllabus</span>
              <button
                type="button"
                onClick={addWeek}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Week
              </button>
            </div>

            <div className="space-y-2.5">
              {syllabus.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
                >
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      min={1}
                      aria-label={`Week ${idx + 1}`}
                      value={item.week}
                      onChange={(e) => updateWeek(idx, 'week', Number(e.target.value))}
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs tabular-nums text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      placeholder="Topic"
                      value={item.topic}
                      onChange={(e) => updateWeek(idx, 'topic', e.target.value)}
                      className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-6">
                    <input
                      type="text"
                      placeholder="Brief summary"
                      value={item.description}
                      onChange={(e) => updateWeek(idx, 'description', e.target.value)}
                      className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    />
                    {syllabus.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeWeek(idx)}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove week"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="whitespace-nowrap rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="whitespace-nowrap rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {loading ? 'Saving...' : course ? 'Save Course' : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
