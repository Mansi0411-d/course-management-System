import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Edit3,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { api } from './lib/api';
import {
  AdminStatus,
  AuthUser,
  CourseRecord,
  EnrollmentRecord,
  EnrollmentStatus,
  StudentRecord,
  StudentStatus,
  SyllabusItem,
} from './types';
import { AuthModal, AuthTab } from './components/AuthModal';
import { StudentModal } from './components/StudentModal';
import { CourseModal } from './components/CourseModal';
import { SyllabusModal } from './components/SyllabusModal';
import { ConfirmModal } from './components/ConfirmModal';
import { ApiReferenceView } from './components/ApiReferenceView';

type NavSection = 'overview' | 'courses' | 'students' | 'enrollments' | 'api';

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'students', label: 'Student Records', icon: Users },
  { id: 'enrollments', label: 'Enrollments', icon: GraduationCap },
  { id: 'api', label: 'API Reference', icon: Code2 },
];

function StudentStatusLabel({ status }: { status: StudentStatus }) {
  if (status === 'active') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Active
      </span>
    );
  }
  if (status === 'on-leave') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
        <Clock className="h-3.5 w-3.5" />
        On Leave
      </span>
    );
  }
  if (status === 'graduated') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-800">
        <GraduationCap className="h-3.5 w-3.5" />
        Graduated
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
      <XCircle className="h-3.5 w-3.5" />
      Suspended
    </span>
  );
}

function EnrollmentStatusLabel({ status }: { status: EnrollmentStatus }) {
  if (status === 'enrolled') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Enrolled
      </span>
    );
  }
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-800">
        <GraduationCap className="h-3.5 w-3.5" />
        Completed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
      <XCircle className="h-3.5 w-3.5" />
      Cancelled
    </span>
  );
}

export default function App() {
  const [section, setSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth held strictly in React state memory (no localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatus>({
    adminClaimed: true,
    envAdminConfigured: false,
    storageMode: 'memory',
  });

  // Data state
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);

  // Filters
  const [courseSearch, setCourseSearch] = useState('');
  const [courseDeptFilter, setCourseDeptFilter] = useState('all');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStatusFilter, setStudentStatusFilter] = useState<'all' | StudentStatus>('all');
  const [studentDeptFilter, setStudentDeptFilter] = useState('all');

  // Modals & feedback
  const [authModal, setAuthModal] = useState<{ open: boolean; tab: AuthTab }>({
    open: false,
    tab: 'login',
  });
  const [studentModal, setStudentModal] = useState<{
    open: boolean;
    student: StudentRecord | null;
  }>({ open: false, student: null });
  const [courseModal, setCourseModal] = useState<{
    open: boolean;
    course: CourseRecord | null;
  }>({ open: false, course: null });
  const [syllabusCourse, setSyllabusCourse] = useState<CourseRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  }, []);

  const loadInitialData = useCallback(async () => {
    setCoursesLoading(true);
    try {
      const [statusRes, coursesRes] = await Promise.all([
        api.getAdminStatus(),
        api.getCourses(),
      ]);
      setAdminStatus({
        adminClaimed: statusRes.adminClaimed,
        envAdminConfigured: statusRes.envAdminConfigured,
        storageMode: statusRes.storageMode,
      });
      setCourses(coursesRes.courses);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to load catalog');
    } finally {
      setCoursesLoading(false);
    }
  }, [showNotice]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const loadStudents = useCallback(async () => {
    if (!token || user?.role !== 'admin') {
      setStudents([]);
      return;
    }
    setStudentsLoading(true);
    try {
      const res = await api.getStudents(token);
      setStudents(res.students);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to load student records');
    } finally {
      setStudentsLoading(false);
    }
  }, [token, user?.role, showNotice]);

  const loadEnrollments = useCallback(async () => {
    if (!token) {
      setEnrollments([]);
      return;
    }
    setEnrollmentsLoading(true);
    try {
      const res = await api.getEnrollments(token);
      setEnrollments(res.enrollments);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to load enrollments');
    } finally {
      setEnrollmentsLoading(false);
    }
  }, [token, showNotice]);

  useEffect(() => {
    if (token) {
      loadEnrollments();
      if (user?.role === 'admin') {
        loadStudents();
      } else {
        setStudents([]);
      }
    } else {
      setEnrollments([]);
      setStudents([]);
    }
  }, [token, user?.role, loadEnrollments, loadStudents]);

  const handleAuthSuccess = (newToken: string, newUser: AuthUser, claimedAdmin?: boolean) => {
    setToken(newToken);
    setUser(newUser);
    if (claimedAdmin) {
      setAdminStatus((prev) => ({ ...prev, adminClaimed: true }));
      showNotice('success', `Admin access claimed. Welcome, ${newUser.name}.`);
    } else {
      showNotice('success', `Signed in as ${newUser.name} (${newUser.role}).`);
    }
    setAuthModal({ open: false, tab: 'login' });
  };

  const handleSignOut = () => {
    setToken(null);
    setUser(null);
    setStudents([]);
    setEnrollments([]);
    showNotice('success', 'Signed out.');
  };

  // Derived collections
  const courseDepartments = useMemo(() => {
    const set = new Set(courses.map((c) => c.department || 'General Studies'));
    return Array.from(set).sort();
  }, [courses]);

  const studentDepartments = useMemo(() => {
    const set = new Set([
      'Computer Science',
      'Data Science',
      'Software Engineering',
      'Electrical Engineering',
      'Business Analytics',
      ...students.map((s) => s.department),
    ]);
    return Array.from(set).sort();
  }, [students]);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      if (courseDeptFilter !== 'all' && c.department !== courseDeptFilter) return false;
      if (courseSearch.trim()) {
        const q = courseSearch.toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.instructor.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [courses, courseDeptFilter, courseSearch]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (studentStatusFilter !== 'all' && s.status !== studentStatusFilter) return false;
      if (studentDeptFilter !== 'all' && s.department !== studentDeptFilter) return false;
      if (studentSearch.trim()) {
        const q = studentSearch.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.studentId.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [students, studentStatusFilter, studentDeptFilter, studentSearch]);

  const enrolledCourseIds = useMemo(() => {
    const ids = new Set<string>();
    for (const e of enrollments) {
      if (e.status === 'enrolled') {
        ids.add(typeof e.course === 'string' ? e.course : e.course._id);
      }
    }
    return ids;
  }, [enrollments]);

  // Handlers
  const handleEnrollCourse = async (courseId: string) => {
    if (!token) {
      setAuthModal({ open: true, tab: 'login' });
      return;
    }
    setEnrollingId(courseId);
    try {
      await api.enrollCourse(token, courseId);
      await loadEnrollments();
      showNotice('success', 'Course enrollment successful.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Enrollment failed');
    } finally {
      setEnrollingId(null);
    }
  };

  const handleCancelEnrollment = async (enrollmentId: string) => {
    if (!token) return;
    try {
      await api.cancelEnrollment(token, enrollmentId);
      await loadEnrollments();
      showNotice('success', 'Enrollment cancelled.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Could not cancel enrollment');
    }
  };

  const handleUpdateEnrollmentStatus = async (
    enrollmentId: string,
    status: EnrollmentStatus
  ) => {
    if (!token) return;
    try {
      await api.updateEnrollmentStatus(token, enrollmentId, status);
      await loadEnrollments();
      showNotice('success', 'Enrollment status updated.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleSaveStudent = async (payload: {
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
  }) => {
    if (!token) return;
    if (studentModal.student) {
      await api.updateStudent(token, studentModal.student._id, payload);
      showNotice('success', 'Student record updated.');
    } else {
      await api.createStudent(token, payload);
      showNotice('success', 'Student record created.');
    }
    await loadStudents();
  };

  const handleSaveCourse = async (payload: {
    code: string;
    title: string;
    description: string;
    instructor: string;
    department: string;
    credits: number;
    duration: string;
    syllabus: SyllabusItem[];
  }) => {
    if (!token) return;
    if (courseModal.course) {
      await api.updateCourse(token, courseModal.course._id, payload);
      showNotice('success', 'Course updated.');
    } else {
      await api.createCourse(token, payload);
      showNotice('success', 'Course created.');
    }
    const res = await api.getCourses();
    setCourses(res.courses);
  };

  const totalCredits = useMemo(
    () => courses.reduce((sum, c) => sum + c.credits, 0),
    [courses]
  );

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === section)?.label || 'Overview';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <button
            type="button"
            onClick={() => {
              setSection('overview');
              setMobileMenuOpen(false);
            }}
            className="whitespace-nowrap shrink-0 font-display text-base font-bold tracking-tight text-slate-900"
          >
            Meridian Registrar
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${active ? 'text-blue-900' : 'text-slate-400'}`}
                  />
                  {item.label}
                </span>
                {item.id === 'students' && user?.role !== 'admin' && (
                  <Lock className="h-3.5 w-3.5 text-slate-400" aria-label="Admin access required" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          {user ? (
            <div className="space-y-3">
              <div>
                <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="truncate text-xs text-slate-500">
                  {user.email} · {user.role === 'admin' ? 'Administrator' : 'Student'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs leading-relaxed text-slate-500">
                Sign in for enrollments or admin student CRUD access.
              </p>
              <button
                type="button"
                onClick={() => setAuthModal({ open: true, tab: 'login' })}
                className="w-full whitespace-nowrap rounded-md bg-blue-900 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                Sign In / Register
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (3-zone contract) */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-6 border-b border-slate-200 bg-white px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-500">Meridian</span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-slate-900">{activeNavLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {section === 'students' && user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => setStudentModal({ open: true, student: null })}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-blue-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Student
              </button>
            )}
            {section === 'courses' && user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => setCourseModal({ open: true, course: null })}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-blue-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Course
              </button>
            )}
            {!user && (
              <button
                type="button"
                onClick={() =>
                  setAuthModal({
                    open: true,
                    tab: !adminStatus.adminClaimed ? 'claim-admin' : 'login',
                  })
                }
                className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {!adminStatus.adminClaimed ? 'Claim Admin / Sign In' : 'Sign In'}
              </button>
            )}
          </div>
        </header>

        {/* Feedback Banner */}
        {notice && (
          <div className="px-6 pt-4">
            <div
              role="status"
              className={`flex items-center justify-between rounded-md border px-4 py-2.5 text-xs font-medium ${
                notice.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              <span className="flex items-center gap-2">
                {notice.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                {notice.text}
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="text-current opacity-70 hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Viewport Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-6">
          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              {!adminStatus.adminClaimed && !user && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5">
                  <div>
                    <h2 className="font-display text-sm font-semibold text-slate-900">
                      First-Run Administrator Setup Available
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      Claim the administrator account to test JWT-protected Student Records CRUD and Course Management APIs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAuthModal({ open: true, tab: 'claim-admin' })}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Claim Admin Access
                  </button>
                </div>
              )}

              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Catalog Courses</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                    {courses.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    <span className="tabular-nums">{totalCredits}</span> total credit hours
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Student Records</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                    {user?.role === 'admin' ? students.length : 'Protected'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {user?.role === 'admin'
                      ? 'Admin CRUD active'
                      : 'Requires Admin JWT'}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Enrollments</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                    {token ? enrollments.filter((e) => e.status === 'enrolled').length : '—'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {token ? 'Active course registrations' : 'Sign in to view'}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Session Access</p>
                  <p className="mt-2 font-display text-2xl font-semibold text-slate-900">
                    {user ? (user.role === 'admin' ? 'Admin' : 'Student') : 'Guest'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {user ? 'Bearer JWT active' : 'Read-only catalog'}
                  </p>
                </div>
              </div>

              {/* 2-Column Workspace Summary */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-lg border border-slate-200 bg-white lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <h2 className="font-display text-sm font-semibold text-slate-900">
                      Active Course Offerings
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection('courses')}
                      className="text-xs font-medium text-blue-900 hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {coursesLoading ? (
                      <div className="p-5 text-xs text-slate-500">Loading courses...</div>
                    ) : (
                      courses.slice(0, 4).map((course) => (
                        <div
                          key={course._id}
                          className="flex items-center justify-between gap-4 px-5 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">
                              {course.title}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {course.code ? `${course.code} · ` : ''}
                              {course.instructor} ·{' '}
                              <span className="tabular-nums">{course.credits}</span> Credits ·{' '}
                              {course.duration}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSyllabusCourse(course)}
                            className="whitespace-nowrap shrink-0 rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Syllabus
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white lg:col-span-5">
                  <div className="border-b border-slate-200 px-5 py-4">
                    <h2 className="font-display text-sm font-semibold text-slate-900">
                      Quick Actions
                    </h2>
                  </div>
                  <div className="space-y-3 p-5">
                    <button
                      type="button"
                      onClick={() => setSection('students')}
                      className="flex w-full items-center justify-between rounded-md border border-slate-200 px-4 py-3 text-left hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          Manage Student Records
                        </p>
                        <p className="text-xs text-slate-500">
                          Add, search, update, or remove student records (Admin JWT)
                        </p>
                      </div>
                      <Users className="h-4 w-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setSection('courses')}
                      className="flex w-full items-center justify-between rounded-md border border-slate-200 px-4 py-3 text-left hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          Browse & Enroll in Courses
                        </p>
                        <p className="text-xs text-slate-500">
                          Inspect weekly syllabi or manage course catalog
                        </p>
                      </div>
                      <BookOpen className="h-4 w-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setSection('api')}
                      className="flex w-full items-center justify-between rounded-md border border-slate-200 px-4 py-3 text-left hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          API Endpoints & Render Setup
                        </p>
                        <p className="text-xs text-slate-500">
                          Copy curl commands and GitHub/Render deployment config
                        </p>
                      </div>
                      <Code2 className="h-4 w-4 text-slate-400" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* COURSES */}
          {section === 'courses' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="relative w-full max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder="Search courses by title, code, or instructor..."
                    className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-md bg-slate-200/70 p-1">
                  <button
                    type="button"
                    onClick={() => setCourseDeptFilter('all')}
                    className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      courseDeptFilter === 'all'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Departments
                  </button>
                  {courseDepartments.map((dept) => (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setCourseDeptFilter(dept)}
                      className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                        courseDeptFilter === dept
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>

              {coursesLoading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-44 animate-pulse rounded-lg border border-slate-200 bg-white"
                    />
                  ))}
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
                  <p className="text-sm font-medium text-slate-900">No courses match your filter</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Clear your search query or create a new course offering.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredCourses.map((course) => {
                    const isEnrolled = enrolledCourseIds.has(course._id);
                    return (
                      <div
                        key={course._id}
                        className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            {course.code && (
                              <>
                                <span className="font-mono font-medium text-slate-700">
                                  {course.code}
                                </span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span>{course.department}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{course.credits} Credits</span>
                            <span aria-hidden="true">·</span>
                            <span>{course.duration}</span>
                          </div>

                          <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                            {course.title}
                          </h3>
                          <p className="mt-1 text-xs font-medium text-slate-600">
                            Instructor: {course.instructor}
                          </p>
                          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                            {course.description}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                          <button
                            type="button"
                            onClick={() => setSyllabusCourse(course)}
                            className="whitespace-nowrap text-xs font-medium text-blue-900 hover:underline"
                          >
                            View Syllabus ({course.syllabus.length} modules)
                          </button>

                          <div className="flex items-center gap-2">
                            {user?.role === 'admin' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setCourseModal({ open: true, course })}
                                  className="inline-flex items-center gap-1 whitespace-nowrap rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({
                                      title: 'Delete Course',
                                      message: `Permanently delete "${course.title}" and remove linked enrollments?`,
                                      onConfirm: async () => {
                                        if (!token) return;
                                        await api.deleteCourse(token, course._id);
                                        const res = await api.getCourses();
                                        setCourses(res.courses);
                                        showNotice('success', 'Course deleted.');
                                      },
                                    })
                                  }
                                  className="inline-flex items-center gap-1 whitespace-nowrap rounded border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled={isEnrolled || enrollingId === course._id}
                                onClick={() => handleEnrollCourse(course._id)}
                                className="whitespace-nowrap rounded-md bg-blue-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:bg-slate-100 disabled:text-slate-600"
                              >
                                {isEnrolled
                                  ? 'Enrolled'
                                  : enrollingId === course._id
                                  ? 'Enrolling...'
                                  : 'Enroll'}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STUDENT RECORDS (JWT Protected Admin Access) */}
          {section === 'students' && (
            <div className="space-y-5">
              {user?.role !== 'admin' ? (
                <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
                    <Lock className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-display text-base font-semibold text-slate-900">
                    JWT-Protected Admin Access Required
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                    All student record endpoints (<span className="font-mono text-xs">/api/students</span>) require an administrator JWT Bearer token.
                    {user?.role === 'student'
                      ? ' You are currently signed in with a student account.'
                      : ''}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    {!adminStatus.adminClaimed && (
                      <button
                        type="button"
                        onClick={() => setAuthModal({ open: true, tab: 'claim-admin' })}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Claim Admin Access
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setAuthModal({ open: true, tab: 'login' })}
                      className="whitespace-nowrap rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Sign In as Admin
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-1 flex-wrap items-center gap-3">
                      <div className="relative w-full max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={studentSearch}
                          onChange={(e) => setStudentSearch(e.target.value)}
                          placeholder="Search name, ID, email..."
                          className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
                        />
                      </div>

                      <select
                        aria-label="Filter by department"
                        value={studentDeptFilter}
                        onChange={(e) => setStudentDeptFilter(e.target.value)}
                        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
                      >
                        <option value="all">All Departments</option>
                        {studentDepartments.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 rounded-md bg-slate-200/70 p-1">
                      {(['all', 'active', 'on-leave', 'graduated', 'suspended'] as const).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setStudentStatusFilter(st)}
                            className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                              studentStatusFilter === st
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {st === 'all' ? 'All' : st.replace('-', ' ')}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Student Records Table */}
                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    {studentsLoading ? (
                      <div className="p-6 text-sm text-slate-500">Loading student records...</div>
                    ) : filteredStudents.length === 0 ? (
                      <div className="px-6 py-12 text-center">
                        <p className="text-sm font-medium text-slate-900">
                          No student records found
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Adjust your filters or add a new student record.
                        </p>
                        <button
                          type="button"
                          onClick={() => setStudentModal({ open: true, student: null })}
                          className="mt-4 inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Student
                        </button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                              <th className="px-5 py-3">Student ID</th>
                              <th className="px-4 py-3">Student</th>
                              <th className="px-4 py-3">Department</th>
                              <th className="px-4 py-3 text-right">Sem</th>
                              <th className="px-4 py-3 text-right">GPA</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {filteredStudents.map((stu) => (
                              <tr key={stu._id} className="hover:bg-slate-50/70">
                                <td className="whitespace-nowrap px-5 py-3 font-mono text-xs font-medium tabular-nums text-slate-700">
                                  {stu.studentId}
                                </td>
                                <td className="px-4 py-3">
                                  <p className="font-medium text-slate-900">{stu.name}</p>
                                  <p className="text-xs text-slate-500">{stu.email}</p>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                                  {stu.department}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-700">
                                  {stu.semester}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs font-medium tabular-nums text-slate-900">
                                  {stu.gpa.toFixed(2)}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3">
                                  <StudentStatusLabel status={stu.status} />
                                </td>
                                <td className="whitespace-nowrap px-5 py-3 text-right">
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setStudentModal({ open: true, student: stu })}
                                      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                      <Edit3 className="h-3 w-3" />
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDelete({
                                          title: 'Delete Student Record',
                                          message: `Permanently delete student record for ${stu.name} (${stu.studentId})?`,
                                          onConfirm: async () => {
                                            if (!token) return;
                                            await api.deleteStudent(token, stu._id);
                                            await loadStudents();
                                            showNotice('success', 'Student record deleted.');
                                          },
                                        })
                                      }
                                      className="inline-flex items-center gap-1 rounded border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ENROLLMENTS */}
          {section === 'enrollments' && (
            <div className="space-y-5">
              {!token ? (
                <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Sign In to Manage Enrollments
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                    Register or sign in with your student or administrator account to view and manage course enrollments.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAuthModal({ open: true, tab: 'login' })}
                    className="mt-5 whitespace-nowrap rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
                  >
                    Sign In / Register
                  </button>
                </div>
              ) : (
                <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                  {enrollmentsLoading ? (
                    <div className="p-6 text-sm text-slate-500">Loading enrollments...</div>
                  ) : enrollments.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <p className="text-sm font-medium text-slate-900">No enrollments yet</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {user?.role === 'admin'
                          ? 'Student enrollments will appear here once students enroll in courses.'
                          : 'Browse the course catalog to enroll in your first course.'}
                      </p>
                      {user?.role === 'student' && (
                        <button
                          type="button"
                          onClick={() => setSection('courses')}
                          className="mt-4 whitespace-nowrap rounded-md bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                        >
                          Browse Courses
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                            <th className="px-5 py-3">Course</th>
                            {user?.role === 'admin' && <th className="px-4 py-3">Student</th>}
                            <th className="px-4 py-3">Instructor</th>
                            <th className="px-4 py-3 text-right">Credits</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-5 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {enrollments.map((enr) => {
                            const courseObj =
                              typeof enr.course === 'object' ? enr.course : null;
                            const studentObj =
                              typeof enr.student === 'object' ? enr.student : null;

                            return (
                              <tr key={enr._id} className="hover:bg-slate-50/70">
                                <td className="px-5 py-3">
                                  <p className="font-medium text-slate-900">
                                    {courseObj?.title || String(enr.course)}
                                  </p>
                                  {courseObj?.code && (
                                    <p className="font-mono text-xs text-slate-500">
                                      {courseObj.code}
                                    </p>
                                  )}
                                </td>
                                {user?.role === 'admin' && (
                                  <td className="px-4 py-3">
                                    <p className="text-sm text-slate-900">
                                      {studentObj?.name || String(enr.student)}
                                    </p>
                                    {studentObj?.email && (
                                      <p className="text-xs text-slate-500">{studentObj.email}</p>
                                    )}
                                  </td>
                                )}
                                <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                                  {courseObj?.instructor || '—'}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-700">
                                  {courseObj?.credits ?? '—'}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3">
                                  <EnrollmentStatusLabel status={enr.status} />
                                </td>
                                <td className="whitespace-nowrap px-5 py-3 text-right">
                                  {user?.role === 'admin' ? (
                                    <select
                                      aria-label="Update enrollment status"
                                      value={enr.status}
                                      onChange={(e) =>
                                        handleUpdateEnrollmentStatus(
                                          enr._id,
                                          e.target.value as EnrollmentStatus
                                        )
                                      }
                                      className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700"
                                    >
                                      <option value="enrolled">Enrolled</option>
                                      <option value="completed">Completed</option>
                                      <option value="cancelled">Cancelled</option>
                                    </select>
                                  ) : enr.status === 'enrolled' ? (
                                    <button
                                      type="button"
                                      onClick={() => handleCancelEnrollment(enr._id)}
                                      className="whitespace-nowrap rounded border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                      Cancel Enrollment
                                    </button>
                                  ) : (
                                    <span className="text-xs text-slate-400">—</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* API REFERENCE */}
          {section === 'api' && (
            <ApiReferenceView user={user} storageMode={adminStatus.storageMode} />
          )}
        </main>
      </div>

      {/* Modals */}
      {authModal.open && (
        <AuthModal
          initialTab={authModal.tab}
          adminClaimed={adminStatus.adminClaimed}
          onClose={() => setAuthModal({ open: false, tab: 'login' })}
          onSuccess={handleAuthSuccess}
        />
      )}

      {studentModal.open && (
        <StudentModal
          student={studentModal.student}
          departments={studentDepartments}
          onClose={() => setStudentModal({ open: false, student: null })}
          onSave={handleSaveStudent}
        />
      )}

      {courseModal.open && (
        <CourseModal
          course={courseModal.course}
          onClose={() => setCourseModal({ open: false, course: null })}
          onSave={handleSaveCourse}
        />
      )}

      {syllabusCourse && (
        <SyllabusModal
          course={syllabusCourse}
          user={user}
          isEnrolled={enrolledCourseIds.has(syllabusCourse._id)}
          enrolling={enrollingId === syllabusCourse._id}
          onClose={() => setSyllabusCourse(null)}
          onEnroll={handleEnrollCourse}
        />
      )}

      {confirmDelete && (
        <ConfirmModal
          title={confirmDelete.title}
          message={confirmDelete.message}
          onClose={() => setConfirmDelete(null)}
          onConfirm={confirmDelete.onConfirm}
        />
      )}
    </div>
  );
}
