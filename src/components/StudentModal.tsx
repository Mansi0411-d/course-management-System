import React, { useState } from 'react';
import { X } from 'lucide-react';
import { StudentRecord, StudentStatus } from '../types';

interface StudentModalProps {
  student?: StudentRecord | null;
  departments: string[];
  onClose: () => void;
  onSave: (payload: {
    studentId?: string;
    name: string;
    email: string;
    phone: string;
    department: string;
    semester: number;
    gpa: number;
    status: StudentStatus;
    enrolledDate: string;
    notes: string;
  }) => Promise<void>;
}

export const StudentModal: React.FC<StudentModalProps> = ({
  student,
  departments,
  onClose,
  onSave,
}) => {
  const [studentId, setStudentId] = useState(student?.studentId || '');
  const [name, setName] = useState(student?.name || '');
  const [email, setEmail] = useState(student?.email || '');
  const [phone, setPhone] = useState(student?.phone || '');
  const [department, setDepartment] = useState(
    student?.department || departments[0] || 'Computer Science'
  );
  const [semester, setSemester] = useState(String(student?.semester ?? 1));
  const [gpa, setGpa] = useState(String(student?.gpa ?? 3.5));
  const [status, setStatus] = useState<StudentStatus>(student?.status || 'active');
  const [enrolledDate, setEnrolledDate] = useState(
    student?.enrolledDate || new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState(student?.notes || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onSave({
        studentId: studentId.trim() || undefined,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        department: department.trim(),
        semester: Number(semester),
        gpa: Number(gpa),
        status,
        enrolledDate,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save student record');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="student-modal-title" className="font-display text-lg font-semibold text-slate-900">
            {student ? `Edit Student Record · ${student.studentId}` : 'Add Student Record'}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stu-id" className="mb-1.5 block text-xs font-medium text-slate-700">
                Student ID {student ? '' : '(Optional auto-generate)'}
              </label>
              <input
                id="stu-id"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="STU-2026-101"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>

            <div>
              <label htmlFor="stu-name" className="mb-1.5 block text-xs font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="stu-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan Sharma"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stu-email" className="mb-1.5 block text-xs font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="stu-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@meridian.edu"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>

            <div>
              <label htmlFor="stu-phone" className="mb-1.5 block text-xs font-medium text-slate-700">
                Phone Number
              </label>
              <input
                id="stu-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0100"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label htmlFor="stu-dept" className="mb-1.5 block text-xs font-medium text-slate-700">
                Department
              </label>
              <input
                id="stu-dept"
                type="text"
                required
                list="dept-options"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
              <datalist id="dept-options">
                {departments.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="stu-sem" className="mb-1.5 block text-xs font-medium text-slate-700">
                Semester (1-12)
              </label>
              <input
                id="stu-sem"
                type="number"
                required
                min={1}
                max={12}
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>

            <div>
              <label htmlFor="stu-gpa" className="mb-1.5 block text-xs font-medium text-slate-700">
                Cumulative GPA
              </label>
              <input
                id="stu-gpa"
                type="number"
                required
                step="0.01"
                min={0}
                max={4}
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stu-status" className="mb-1.5 block text-xs font-medium text-slate-700">
                Academic Status
              </label>
              <select
                id="stu-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StudentStatus)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              >
                <option value="active">Active</option>
                <option value="on-leave">On Leave</option>
                <option value="graduated">Graduated</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>

            <div>
              <label htmlFor="stu-date" className="mb-1.5 block text-xs font-medium text-slate-700">
                Admission Date
              </label>
              <input
                id="stu-date"
                type="date"
                required
                value={enrolledDate}
                onChange={(e) => setEnrolledDate(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              />
            </div>
          </div>

          <div>
            <label htmlFor="stu-notes" className="mb-1.5 block text-xs font-medium text-slate-700">
              Advisor Notes
            </label>
            <textarea
              id="stu-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Academic standing, honors, or advisor remarks..."
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            />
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
              {loading ? 'Saving...' : student ? 'Save Changes' : 'Create Student Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
