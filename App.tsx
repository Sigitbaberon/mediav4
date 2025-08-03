
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import FindTasksPage from './pages/FindTasksPage';
import CreateTaskPage from './pages/CreateTaskPage';
import MyTasksPage from './pages/MyTasksPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { Role } from './types';

function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute roles={[Role.USER, Role.ADMIN]}>
              <DashboardPage />
            </ProtectedRoute>
          } />
          <Route path="/find-tasks" element={
            <ProtectedRoute roles={[Role.USER]}>
              <FindTasksPage />
            </ProtectedRoute>
          } />
          <Route path="/create-task" element={
            <ProtectedRoute roles={[Role.USER]}>
              <CreateTaskPage />
            </ProtectedRoute>
          } />
          <Route path="/my-tasks" element={
            <ProtectedRoute roles={[Role.USER]}>
              <MyTasksPage />
            </ProtectedRoute>
          } />
          
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}

export default App;
