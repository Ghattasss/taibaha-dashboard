import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { AttackDetails } from './components/AttackDetails';
import { AttacksList } from './components/AttacksList';
import { HoneypotLinks } from './components/HoneypotLinks';
import { GeoMap } from './components/GeoMap';
import StudentLogins from './components/StudentLogins';
import { LoginDetails } from './components/LoginDetails';
import { Login } from './components/Login';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in (from localStorage)
    const authStatus = localStorage.getItem('honeypot_auth');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const handleLoginSuccess = () => {
    localStorage.setItem('honeypot_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('honeypot_auth');
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Login onLoginSuccess={handleLoginSuccess} />
        <Toaster position="top-center" richColors />
      </>
    );
  }

  return (
    <BrowserRouter>
      <Layout onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/attacks" element={<AttacksList />} />
          <Route path="/attacks/:id" element={<AttackDetails />} />
          <Route path="/honeypots" element={<HoneypotLinks />} />
          <Route path="/geo-map" element={<GeoMap />} />
          <Route path="/student-logins" element={<StudentLogins />} />
          <Route path="/login-details/:id" element={<LoginDetails />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
      <Toaster position="top-center" richColors />
    </BrowserRouter>
  );
}
