import React, { useState } from 'react';
import { loginEmail, registerEmail, loginGoogle, createProfile, getProfile } from '../firebase.js';

export default function Auth({ onSuccess }) {
  const [mode, setMode] = useState('login'); // login | register
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmail = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      let cred;
      if (mode === 'register') {
        cred = await registerEmail(email, password);
        await createProfile(cred.user.uid, { name, email, photoURL: null });
        onSuccess(cred.user, null);
      } else {
        cred = await loginEmail(email, password);
        const p = await getProfile(cred.user.uid);
        onSuccess(cred.user, p);
      }
    } catch (e) {
      const msgs = { 'auth/user-not-found': 'Email non trovata', 'auth/wrong-password': 'Password errata', 'auth/email-already-in-use': 'Email già registrata', 'auth/weak-password': 'Password troppo corta (min. 6 caratteri)' };
      setError(msgs[e.code] || 'Si è verificato un errore');
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    setLoading(true); setError('');
    try {
      const cred = await loginGoogle();
      let p = await getProfile(cred.user.uid);
      if (!p) { await createProfile(cred.user.uid, { name: cred.user.displayName, email: cred.user.email, photoURL: cred.user.photoURL }); p = null; }
      onSuccess(cred.user, p);
    } catch (e) { setError('Errore login Google'); }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f0e1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#faf8f3', borderRadius: 24, padding: '40px 36px', width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: '#c9a84c', marginBottom: 4 }}>道</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#1a1a2e' }}>TaoLingo</div>
          <div style={{ fontSize: 14, color: '#6b6b8a', marginTop: 8 }}>{mode === 'login' ? 'Bentornato!' : 'Crea il tuo account'}</div>
        </div>

        <button onClick={handleGoogle} disabled={loading} className="btn btn-google" style={{ marginBottom: 20, padding: '14px 20px', borderRadius: 12, border: '2px solid rgba(26,26,46,0.12)', background: 'white', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: 15, fontWeight: 600, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          Continua con Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, color: '#6b6b8a', fontSize: 13 }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(26,26,46,0.12)' }} />
          oppure
          <div style={{ flex: 1, height: 1, background: 'rgba(26,26,46,0.12)' }} />
        </div>

        <form onSubmit={handleEmail}>
          {mode === 'register' && (
            <div className="form-group">
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6b6b8a', marginBottom: 6 }}>Nome</label>
              <input className="input" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Il tuo nome" required />
            </div>
          )}
          <div className="form-group">
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6b6b8a', marginBottom: 6 }}>Email</label>
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="tuaemail@esempio.it" required />
          </div>
          <div className="form-group">
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6b6b8a', marginBottom: 6 }}>Password</label>
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          {error && <div className="error-msg" style={{ color: '#c0392b', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>{error}</div>}
          <button type="submit" disabled={loading} style={{ width: '100%', padding: '15px', background: '#1a1a2e', color: '#c9a84c', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-display)', letterSpacing: 1 }}>
            {loading ? '...' : mode === 'login' ? 'Accedi' : 'Crea account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#6b6b8a' }}>
          {mode === 'login' ? 'Non hai un account? ' : 'Hai già un account? '}
          <span onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} style={{ color: '#c9a84c', fontWeight: 600, cursor: 'pointer' }}>
            {mode === 'login' ? 'Registrati' : 'Accedi'}
          </span>
        </div>
      </div>
    </div>
  );
}
