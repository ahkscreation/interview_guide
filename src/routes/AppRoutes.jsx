import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';

const HomePage = lazy(() => import('../pages/Home/HomePage'));
const TechnologyPage = lazy(() => import('../pages/Technology/TechnologyPage'));
const NotesPage = lazy(() => import('../pages/Notes/NotesPage'));
const BookmarksPage = lazy(() => import('../pages/Bookmarks/BookmarksPage'));

const AdminLoginPage = lazy(() => import('../pages/Admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('../pages/Admin/AdminDashboardPage'));
const ManageTechnologies = lazy(() => import('../pages/Admin/ManageTechnologies'));
const ManageQuestions = lazy(() => import('../pages/Admin/ManageQuestions'));
const ManageNotes = lazy(() => import('../pages/Admin/ManageNotes'));

function PageLoader() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
      Loading...
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/tech/:slug" element={<TechnologyPage />} />
          <Route path="/tech/:slug/notes/:noteId" element={<NotesPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
        </Route>

        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="technologies" element={<ManageTechnologies />} />
          <Route path="questions" element={<ManageQuestions />} />
          <Route path="notes" element={<ManageNotes />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
