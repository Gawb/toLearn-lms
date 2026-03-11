import React, { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./presentation/layouts/MainLayout";
import AdminLayout from "./presentation/layouts/AdminLayout";
import ErrorBoundary from "./presentation/components/ErrorBoundary";

// Lazy Loaded Pages
const HomePage = React.lazy(() => import("./presentation/pages/HomePage"));
const LoginPage = React.lazy(() => import("./presentation/pages/LoginPage"));
const RegisterPage = React.lazy(() => import("./presentation/pages/RegisterPage"));
const MyCoursesPage = React.lazy(() => import("./presentation/pages/MyCoursesPage"));
const CourseDetailsPage = React.lazy(() => import("./presentation/pages/CourseDetailsPage"));
const ProfilePage = React.lazy(() => import("./presentation/pages/ProfilePage"));
const SettingsPage = React.lazy(() => import("./presentation/pages/SettingsPage"));

const CreateCoursePage = React.lazy(() => import("./presentation/pages/CreateCoursePage"));
const EditCoursePage = React.lazy(() => import("./presentation/pages/EditCoursePage"));
const CreateLessonPage = React.lazy(() => import("./presentation/pages/CreateLessonPage"));
const EditLessonPage = React.lazy(() => import("./presentation/pages/EditLessonPage"));
const CreateEvaluationPage = React.lazy(() => import("./presentation/pages/CreateEvaluationPage"));

const AdminDashboardPage = React.lazy(() => import("./presentation/pages/admin/AdminDashboardPage"));
const UserManagementPage = React.lazy(() => import("./presentation/pages/UserManagementPage"));
const AdminCourseListPage = React.lazy(() => import("./presentation/pages/admin/AdminCourseListPage"));
const AdminStudentProgressPage = React.lazy(() => import("./presentation/pages/admin/AdminStudentProgressPage"));

const ReviewerDashboard = React.lazy(() => import("./presentation/pages/reviewer/ReviewerDashboardPage"));
const ReviewCoursePage = React.lazy(() => import("./presentation/pages/reviewer/ReviewCoursePage"));

import { ToastContainer } from "./presentation/components/ui/ToastContainer";
import { useAuth } from "./presentation/context/AuthContext";


// Simple Guard Component
const RoleGuard = ({ children, allowedRoles }: { children: React.ReactElement, allowedRoles: string[] }) => {
  const { role, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && !allowedRoles.includes(role.toLowerCase())) return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <>
      <ToastContainer />
      <ErrorBoundary>
        <Suspense fallback={<div className="flex h-screen w-full items-center justify-center"><p className="text-xl text-gray-500">Cargando aplicación...</p></div>}>
          <Routes>
            {/* Auth Routes (Standalone, No Navbar) */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Public & Student Routes (With Navbar) */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />

              <Route path="/my-courses" element={
                <RoleGuard allowedRoles={['student', 'teacher', 'admin']}>
                  <MyCoursesPage />
                </RoleGuard>
              } />

              <Route path="/profile" element={
                <RoleGuard allowedRoles={['student', 'teacher', 'admin', 'reviewer']}>
                  <ProfilePage />
                </RoleGuard>
              } />

              <Route path="/settings" element={
                <RoleGuard allowedRoles={['student', 'teacher', 'admin', 'reviewer']}>
                  <SettingsPage />
                </RoleGuard>
              } />

              <Route path="/courses/:id" element={<CourseDetailsPage />} />

              {/* Teacher Routes (Protected) */}
              <Route path="/create" element={
                <RoleGuard allowedRoles={['teacher', 'admin']}>
                  <CreateCoursePage />
                </RoleGuard>
              } />

              <Route path="/courses/:id/edit" element={
                <RoleGuard allowedRoles={['teacher', 'admin']}>
                  <EditCoursePage />
                </RoleGuard>
              } />

              <Route path="/courses/:courseId/new-lesson" element={
                <RoleGuard allowedRoles={['teacher', 'admin']}>
                  <CreateLessonPage />
                </RoleGuard>
              } />

              <Route path="/courses/:courseId/lessons/:lessonId/edit" element={
                <RoleGuard allowedRoles={['teacher', 'admin']}>
                  <EditLessonPage />
                </RoleGuard>
              } />

              <Route path="/courses/:courseId/modules/:moduleId/new-evaluation" element={
                <RoleGuard allowedRoles={['teacher', 'admin']}>
                  <CreateEvaluationPage />
                </RoleGuard>
              } />
            </Route>



            {/* Admin Routes (Custom Layout) */}
            <Route path="/admin" element={
              <RoleGuard allowedRoles={['admin']}>
                <AdminLayout />
              </RoleGuard>
            }>
              <Route index element={<AdminDashboardPage />} />
              <Route path="users" element={<UserManagementPage />} />
              <Route path="courses" element={<AdminCourseListPage />} />

              <Route path="students-progress" element={<AdminStudentProgressPage />} />
              {/* Future settings route */}
            </Route>

            {/* Reviewer Routes */}
            <Route path="/reviewer" element={
              <RoleGuard allowedRoles={['reviewer', 'admin']}>
                <ReviewerDashboard />
              </RoleGuard>
            } />

            <Route path="/reviewer/courses/:id" element={
              <RoleGuard allowedRoles={['reviewer', 'admin']}>
                <ReviewCoursePage />
              </RoleGuard>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
  );
}

export default App;