import {
  AdminStatus,
  AuthUser,
  CourseRecord,
  EnrollmentRecord,
  EnrollmentStatus,
  StudentRecord,
  StudentStatus,
  SyllabusItem,
} from '../types';

async function request<T>(
  path: string,
  options: {
    method?: string;
    token?: string | null;
    body?: unknown;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(path, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getAdminStatus: () => request<AdminStatus & { success: boolean }>('/api/auth/admin-status'),

  claimAdmin: (payload: { name: string; email: string; password: string }) =>
    request<{ success: boolean; message: string; token: string; user: AuthUser }>(
      '/api/auth/claim-admin',
      { method: 'POST', body: payload }
    ),

  register: (payload: { name: string; email: string; password: string }) =>
    request<{ success: boolean; message: string; token: string; user: AuthUser }>(
      '/api/auth/register',
      { method: 'POST', body: payload }
    ),

  login: (payload: { email: string; password: string }) =>
    request<{ success: boolean; message: string; token: string; user: AuthUser }>(
      '/api/auth/login',
      { method: 'POST', body: payload }
    ),

  getMe: (token: string) =>
    request<{ success: boolean; user: AuthUser }>('/api/auth/me', { token }),

  // Courses
  getCourses: () =>
    request<{ success: boolean; total: number; courses: CourseRecord[] }>('/api/courses'),

  createCourse: (
    token: string,
    payload: {
      code?: string;
      title: string;
      description: string;
      instructor: string;
      department?: string;
      credits: number;
      duration: string;
      syllabus: SyllabusItem[];
    }
  ) =>
    request<{ success: boolean; message: string; course: CourseRecord }>('/api/courses', {
      method: 'POST',
      token,
      body: payload,
    }),

  updateCourse: (
    token: string,
    id: string,
    payload: Partial<{
      code: string;
      title: string;
      description: string;
      instructor: string;
      department: string;
      credits: number;
      duration: string;
      syllabus: SyllabusItem[];
    }>
  ) =>
    request<{ success: boolean; message: string; course: CourseRecord }>(
      `/api/courses/${encodeURIComponent(id)}`,
      { method: 'PUT', token, body: payload }
    ),

  deleteCourse: (token: string, id: string) =>
    request<{ success: boolean; message: string }>(
      `/api/courses/${encodeURIComponent(id)}`,
      { method: 'DELETE', token }
    ),

  // Students (JWT Protected Admin CRUD)
  getStudents: (
    token: string,
    params?: { search?: string; department?: string; status?: string }
  ) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.department && params.department !== 'all') {
      query.set('department', params.department);
    }
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    const qs = query.toString();
    return request<{ success: boolean; total: number; students: StudentRecord[] }>(
      `/api/students${qs ? `?${qs}` : ''}`,
      { token }
    );
  },

  createStudent: (
    token: string,
    payload: {
      studentId?: string;
      name: string;
      email: string;
      phone?: string;
      department: string;
      semester: number;
      gpa: number;
      status: StudentStatus;
      enrolledDate?: string;
      notes?: string;
    }
  ) =>
    request<{ success: boolean; message: string; student: StudentRecord }>('/api/students', {
      method: 'POST',
      token,
      body: payload,
    }),

  updateStudent: (
    token: string,
    id: string,
    payload: Partial<{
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
  ) =>
    request<{ success: boolean; message: string; student: StudentRecord }>(
      `/api/students/${encodeURIComponent(id)}`,
      { method: 'PUT', token, body: payload }
    ),

  deleteStudent: (token: string, id: string) =>
    request<{ success: boolean; message: string }>(
      `/api/students/${encodeURIComponent(id)}`,
      { method: 'DELETE', token }
    ),

  // Enrollments
  getEnrollments: (token: string) =>
    request<{ success: boolean; total: number; enrollments: EnrollmentRecord[] }>(
      '/api/enrollments',
      { token }
    ),

  enrollCourse: (token: string, courseId: string) =>
    request<{ success: boolean; message: string; enrollment: EnrollmentRecord }>(
      '/api/enrollments',
      { method: 'POST', token, body: { courseId } }
    ),

  cancelEnrollment: (token: string, id: string) =>
    request<{ success: boolean; message: string }>(
      `/api/enrollments/${encodeURIComponent(id)}`,
      { method: 'DELETE', token }
    ),

  updateEnrollmentStatus: (token: string, id: string, status: EnrollmentStatus) =>
    request<{ success: boolean; message: string; enrollment: EnrollmentRecord }>(
      `/api/enrollments/${encodeURIComponent(id)}/status`,
      { method: 'PATCH', token, body: { status } }
    ),
};
