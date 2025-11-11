import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { HomePage } from './pages/home-page';
import { LoginPage } from './pages/login-page';
import { SignupPage } from './pages/signup-page';
import { ElderDashboard } from './pages/elder-dashboard';
import { VolunteerDashboard } from './pages/volunteer-dashboard';
import { RequestHelpPage } from './pages/request-help-page';
import { NearbyRequestsPage } from './pages/nearby-requests-page';
import { TaskDetailsPage } from './pages/task-details-page';
import { ProgressTrackerPage } from './pages/progress-tracker-page';
import { AboutPage } from './pages/about-page';
import { AllRequestsPage } from './pages/all-requests-page';
import { getSupabaseClient } from './utils/supabase/client';
import { projectId } from './utils/supabase/info';

const supabase = getSupabaseClient();

export interface User {
  id: string;
  email: string;
  userType: 'elder' | 'volunteer';
  name: string;
  age?: number;
  location?: string;
  phone?: string;
  skills?: string[];
  availability?: string[];
  points?: number;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (session && session.access_token) {
        setAccessToken(session.access_token);
        await fetchUserProfile(session.user.id, session.access_token);
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async (userId: string, token: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/user/${userId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAccessToken(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage user={user} onLogout={handleLogout} />} />
        <Route 
          path="/login" 
          element={
            user ? <Navigate to={user.userType === 'elder' ? '/dashboard/elder' : '/dashboard/volunteer'} /> : 
            <LoginPage onLoginSuccess={(userData, token) => { setUser(userData); setAccessToken(token); }} />
          } 
        />
        <Route 
          path="/signup" 
          element={
            user ? <Navigate to={user.userType === 'elder' ? '/dashboard/elder' : '/dashboard/volunteer'} /> : 
            <SignupPage onSignupSuccess={(userData, token) => { setUser(userData); setAccessToken(token); }} />
          } 
        />
        <Route 
          path="/dashboard/elder" 
          element={
            user && user.userType === 'elder' ? 
            <ElderDashboard user={user} accessToken={accessToken!} onLogout={handleLogout} /> : 
            <Navigate to="/login" />
          } 
        />
        <Route 
          path="/dashboard/volunteer" 
          element={
            user && user.userType === 'volunteer' ? 
            <VolunteerDashboard user={user} accessToken={accessToken!} onLogout={handleLogout} /> : 
            <Navigate to="/login" />
          } 
        />
        <Route 
          path="/request-help" 
          element={
            user && user.userType === 'elder' ? 
            <RequestHelpPage user={user} accessToken={accessToken!} onLogout={handleLogout} /> : 
            <Navigate to="/login" />
          } 
        />
        <Route 
          path="/nearby-requests" 
          element={
            user && user.userType === 'volunteer' ? 
            <NearbyRequestsPage user={user} accessToken={accessToken!} onLogout={handleLogout} /> : 
            <Navigate to="/login" />
          } 
        />
        <Route 
          path="/all-requests" 
          element={
            user && user.userType === 'volunteer' ? 
            <AllRequestsPage user={user} accessToken={accessToken!} onLogout={handleLogout} /> : 
            <Navigate to="/login" />
          } 
        />
        <Route 
          path="/task/:taskId" 
          element={
            user ? 
            <TaskDetailsPage user={user} accessToken={accessToken!} onLogout={handleLogout} /> : 
            <Navigate to="/login" />
          } 
        />
        <Route 
          path="/progress" 
          element={
            user && user.userType === 'volunteer' ? 
            <ProgressTrackerPage user={user} accessToken={accessToken!} onLogout={handleLogout} /> : 
            <Navigate to="/login" />
          } 
        />
        <Route path="/about" element={<AboutPage user={user} onLogout={handleLogout} />} />
        {/* Catch-all route - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}