// App.jsx - Main application component with all routes


import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Loader from './components/Loader';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            {/* Dashboard Parent Route */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            >
              {/* Nested Dashboard Routes */}
              <Route index element={<WorkspaceWrapper />} />
              <Route path="projects" element={<ProjectsListWrapper />} />
              <Route path="projects/:projectId" element={<ProjectWrapper />} />
              <Route path="team" element={<TeamWrapper />} />
              <Route path="calendar" element={<CalendarWrapper />} />
            </Route>

            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

// These wrappers will be handled by Outlet in DashboardPage, 
// but we define them here to keep App.jsx clean.
// In reality, DashboardPage will handle the logic, 
// so we just need the structure in App.jsx.
function WorkspaceWrapper() { return null; }
function ProjectsListWrapper() { return null; }
function ProjectWrapper() { return null; }
function TeamWrapper() { return null; }
function CalendarWrapper() { return null; }

export default App;
