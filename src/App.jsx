import React, { useState, useEffect } from 'react';
import { onAuth, getProfile } from './firebase.js';
import Landing from './pages/Landing.jsx';
import Auth from './pages/Auth.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Lesson from './pages/Lesson.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState('landing'); // landing | auth | onboarding | dashboard | lesson
  const [currentLesson, setCurrentLesson] = useState(null);

  useEffect(() => {
    return onAuth(async (u) => {
      if (u) {
        const p = await getProfile(u.uid);
        setUser(u);
        setProfile(p);
        if (!p || !p.selectedLanguage) setPage('onboarding');
        else setPage('dashboard');
      } else {
        setUser(null); setProfile(null); setPage('landing');
      }
      setLoading(false);
    });
  }, []);

  const refreshProfile = async () => {
    if (user) { const p = await getProfile(user.uid); setProfile(p); }
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="loading-logo">道 TaoLingo</div>
      <div className="spinner" />
    </div>
  );

  if (page === 'landing') return <Landing onStart={() => setPage('auth')} />;
  if (page === 'auth') return <Auth onSuccess={(u, p) => { setUser(u); setProfile(p); setPage(p?.selectedLanguage ? 'dashboard' : 'onboarding'); }} />;
  if (page === 'onboarding') return <Onboarding user={user} onComplete={(p) => { setProfile(p); setPage('dashboard'); }} />;
  if (page === 'lesson' && currentLesson) return <Lesson lesson={currentLesson} user={user} profile={profile} onComplete={() => { refreshProfile(); setPage('dashboard'); }} onBack={() => setPage('dashboard')} />;
  return <Dashboard user={user} profile={profile} onOpenLesson={(l) => { setCurrentLesson(l); setPage('lesson'); }} onRefresh={refreshProfile} />;
}
