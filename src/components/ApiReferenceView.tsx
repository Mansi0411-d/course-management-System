import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { AuthUser } from '../types';

interface ApiReferenceViewProps {
  user: AuthUser | null;
  storageMode: 'mongodb' | 'memory';
}

interface EndpointSpec {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  access: string;
  summary: string;
  sampleBody?: string;
}

const ENDPOINTS: EndpointSpec[] = [
  {
    method: 'POST',
    path: '/api/auth/register',
    access: 'Public',
    summary: 'Register a student account with bcrypt password hashing and receive a JWT.',
    sampleBody: '{"name":"Mansi Sorout","email":"mansi@meridian.edu","password":"secret123"}',
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    access: 'Public',
    summary: 'Authenticate email + password and issue a signed 24h JWT Bearer token.',
    sampleBody: '{"email":"mansi@meridian.edu","password":"secret123"}',
  },
  {
    method: 'POST',
    path: '/api/auth/claim-admin',
    access: 'First-Run Only',
    summary: 'One-time admin bootstrap route when no admin exists yet.',
    sampleBody: '{"name":"Admin","email":"admin@meridian.edu","password":"strongpassword"}',
  },
  {
    method: 'GET',
    path: '/api/students',
    access: 'JWT · Admin Only',
    summary: 'List all student records with optional ?search=, ?department=, ?status= filters.',
  },
  {
    method: 'POST',
    path: '/api/students',
    access: 'JWT · Admin Only',
    summary: 'Create a new student record with department, semester, GPA, and status.',
    sampleBody:
      '{"name":"Rohan Verma","email":"rohan@meridian.edu","department":"Computer Science","semester":3,"gpa":3.75,"status":"active"}',
  },
  {
    method: 'GET',
    path: '/api/students/:id',
    access: 'JWT · Admin Only',
    summary: 'Fetch a single student record by ID.',
  },
  {
    method: 'PUT',
    path: '/api/students/:id',
    access: 'JWT · Admin Only',
    summary: 'Update fields on an existing student record.',
    sampleBody: '{"semester":4,"gpa":3.82,"status":"active"}',
  },
  {
    method: 'DELETE',
    path: '/api/students/:id',
    access: 'JWT · Admin Only',
    summary: 'Permanently delete a student record.',
  },
  {
    method: 'GET',
    path: '/api/courses',
    access: 'Public',
    summary: 'Retrieve the full course catalog and weekly syllabi.',
  },
  {
    method: 'POST',
    path: '/api/courses',
    access: 'JWT · Admin Only',
    summary: 'Create a new course offering.',
  },
  {
    method: 'PUT',
    path: '/api/courses/:id',
    access: 'JWT · Admin Only',
    summary: 'Update course details or syllabus.',
  },
  {
    method: 'DELETE',
    path: '/api/courses/:id',
    access: 'JWT · Admin Only',
    summary: 'Delete a course and its linked enrollments.',
  },
  {
    method: 'POST',
    path: '/api/enrollments',
    access: 'JWT · Student',
    summary: 'Enroll the signed-in student into a courseId.',
    sampleBody: '{"courseId":"<course_id>"}',
  },
  {
    method: 'GET',
    path: '/api/enrollments',
    access: 'JWT · Protected',
    summary: 'Students retrieve own enrollments; admins retrieve all enrollments.',
  },
  {
    method: 'DELETE',
    path: '/api/enrollments/:id',
    access: 'JWT · Student',
    summary: 'Cancel an active enrollment.',
  },
];

export const ApiReferenceView: React.FC<ApiReferenceViewProps> = ({ user, storageMode }) => {
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const copyCurl = async (ep: EndpointSpec) => {
    const origin = window.location.origin;
    const authPart = ep.access.includes('JWT') ? ` -H "Authorization: Bearer <YOUR_JWT_TOKEN>"` : '';
    const bodyPart = ep.sampleBody
      ? ` -H "Content-Type: application/json" -d '${ep.sampleBody}'`
      : '';
    const cmd = `curl -X ${ep.method} "${origin}${ep.path}"${authPart}${bodyPart}`;
    await navigator.clipboard.writeText(cmd);
    setCopiedPath(ep.path + ep.method);
    setTimeout(() => setCopiedPath(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              REST API Endpoints
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Active persistence mode:{' '}
              <span className="font-mono font-medium text-slate-800">
                {storageMode === 'mongodb' ? 'MongoDB (Mongoose)' : 'In-Memory Fallback (set MONGO_URI for MongoDB)'}
              </span>
              {user && (
                <>
                  {' · '}Signed in as <span className="font-medium text-slate-800">{user.email}</span> ({user.role})
                </>
              )}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-6 py-3">Method</th>
                <th className="px-4 py-3">Endpoint</th>
                <th className="px-4 py-3">Access</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-6 py-3 text-right">Snippet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {ENDPOINTS.map((ep) => {
                const key = ep.path + ep.method;
                const methodColor =
                  ep.method === 'GET'
                    ? 'text-blue-800'
                    : ep.method === 'POST'
                    ? 'text-emerald-700'
                    : ep.method === 'DELETE'
                    ? 'text-red-700'
                    : 'text-amber-700';

                return (
                  <tr key={key} className="hover:bg-slate-50/70">
                    <td className={`px-6 py-3 font-mono text-xs font-semibold ${methodColor}`}>
                      {ep.method}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-900">{ep.path}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                      {ep.access}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{ep.summary}</td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => copyCurl(ep)}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {copiedPath === key ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-slate-500" />
                            Copy curl
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            GitHub Repository Push Commands
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Export or clone your project workspace locally and push to your GitHub remote.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-md border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800">
{`git init
git add .
git commit -m "Course & Student Management System"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main`}
          </pre>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Render Web Service Configuration
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Included <span className="font-mono">render.yaml</span> configures build and start commands automatically.
          </p>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between border-b border-slate-100 py-1.5">
              <dt className="font-medium text-slate-600">Build Command</dt>
              <dd className="font-mono text-slate-900">npm install && npm run build</dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-1.5">
              <dt className="font-medium text-slate-600">Start Command</dt>
              <dd className="font-mono text-slate-900">npm start</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="font-medium text-slate-600">Required Env Vars</dt>
              <dd className="font-mono text-slate-900">MONGO_URI, JWT_SECRET, ADMIN_PASSCODE</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};
