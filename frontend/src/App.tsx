import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Landing } from '@/pages/Landing';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Onboarding } from '@/pages/Onboarding';
import { Dashboard } from '@/pages/Dashboard';
import { Browse } from '@/pages/Browse';
import { Profile } from '@/pages/Profile';
import { Matches } from '@/pages/Matches';
import { Messages } from '@/pages/Messages';
import { ClassDetail } from '@/pages/ClassDetail';
import { Session } from '@/pages/Session';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<AppLayout><Landing /></AppLayout>} />
        <Route path="/onboarding" element={<ProtectedRoute><AppLayout showFooter={false}><Onboarding /></AppLayout></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/browse" element={<AppLayout><Browse /></AppLayout>} />
        <Route path="/class/:id" element={<AppLayout><ClassDetail /></AppLayout>} />
        <Route path="/profile" element={<ProtectedRoute><AppLayout><Profile /></AppLayout></ProtectedRoute>} />
        <Route path="/u/:id" element={<ProtectedRoute><AppLayout><Profile /></AppLayout></ProtectedRoute>} />
        <Route path="/matches" element={<ProtectedRoute><AppLayout><Matches /></AppLayout></ProtectedRoute>} />
        <Route path="/messages" element={<ProtectedRoute><AppLayout showFooter={false}><Messages /></AppLayout></ProtectedRoute>} />
        <Route path="/session/:id" element={<ProtectedRoute><AppLayout showFooter={false}><Session /></AppLayout></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
