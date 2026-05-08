import React, { useState } from 'react';
import { logout } from '../firebase.js';

const LANG_INFO = {
  ko: { flag: '🇰🇷', name: '한국어', roman: 'Coreano', color: '#e74c3c' },
  ja: { flag: '🇯🇵', name: '日本語', roman: 'Giapponese', color: '#e67e22' },
  zh: { flag: '🇨🇳', name: '中文', roman: 'Cinese', color: '#c0392b' },
  th: { flag: '🇹🇭', name: 'ภาษาไทย', roman: 'Thailandese', color: '#8e44ad' },
};

const PROFILE_INFO = {
  drama: { icon: '🎬', name: 'Drama & Pop' },
  business: { icon: '💼', name: 'Business' },
  daily: { icon: '🌏', name: 'Quotidiano' },
  academic: { icon: '📚', name: 'Studio' },
};

// Lezioni di esempio per ogni lingua/profilo
const LESSONS = {
  ko: [
    { id: 'ko_1', title: 'Saluti di base', description: 'Ciao, grazie, prego', xp: 10, duration: '5 min', icon: '👋', locked: false },
    { id: 'ko_2', title: 'Presentarsi', description: 'Il mio nome è...', xp: 15, duration: '8 min', icon: '🙋', locked: false },
    { id: 'ko_3', title: 'Numeri 1-10', description: 'Contare in coreano', xp: 10, duration: '6 min', icon: '🔢', locked: true },
    { id: 'ko_4', title: 'Frasi dal drama', description: 'Espressioni popolari', xp: 20, duration: '10 min', icon: '📺', locked: true },
  ],
  ja: [
    { id: 'ja_1', title: 'Saluti di base', description: 'Ohayo, Konnichiwa', xp: 10, duration: '5 min', icon: '👋', locked: false },
    { id: 'ja_2', title: 'Hiragana — parte 1', description: 'A, I, U, E, O', xp: 15, duration: '10 min', icon: '🔤', locked: false },
    { id: 'ja_3', title: 'Numeri', description: 'Ichi, ni, san...', xp: 10, duration: '6 min', icon: '🔢', locked: true },
    { id: 'ja_4', title: 'Frasi da anime', description: 'Espressioni comuni', xp: 20, duration: '10 min', icon: '📺', locked: true },
  ],
  zh: [
    { id: 'zh_1', title: 'Saluti di base', description: 'Nǐ hǎo, Xièxiè', xp: 10, duration: '5 min', icon: '👋', locked: false },
    { id: 'zh_2', title: 'I 4 toni', description: 'Come funziona il cinese', xp: 20, duration: '12 min', icon: '🎵', locked: false },
    { id: 'zh_3', title: 'Numeri', description: 'Yī, èr, sān...', xp: 10, duration: '6 min', icon: '🔢', locked: true },
  ],
  th: [
    { id: 'th_1', title: 'Saluti di base', description: 'Sawasdee, Khob khun', xp: 10, duration: '5 min', icon: '👋', locked: false },
    { id: 'th_2', title: 'Alfabeto Thai', description: 'Le consonanti base', xp: 25, duration: '15 min', icon: '🔤', locked: false },
  ],
};

export default function Dashboard({ user, profile, onOpenLesson, onRefresh }) {
  const lang = profile?.selectedLanguage || 'ko';
  const langInfo = LANG_INFO[lang] || LANG_INFO.ko;
  const profileInfo = PROFILE_INFO[profile?.learningProfile] || PROFILE_INFO.drama;
  const lessons = LESSONS[lang] || LESSONS.ko;

  const isPro = profile?.plan === 'pro';
  const isTrial = profile?.plan === 'trial';
  const trialDaysLeft = profile?.trialEndsAt ? Math.max(0, Math.ceil((profile.trialEndsAt - Date.now()) / (1000 * 60 * 60 * 24))) : 0;

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f3', fontFamily: 'var(--font-body)' }}>
      {/* Header */}
      <div style={{ background: '#0f0e1a', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#c9a84c', letterSpacing: 3 }}>道 TaoLingo</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* XP */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#c9a84c', fontSize: 14, fontWeight: 700 }}>
            ⭐ {profile?.xp || 0} XP
          </div>
          {/* Streak */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#e67e22', fontSize: 14, fontWeight: 700 }}>
            🔥 {profile?.streak || 0}
          </div>
          {/* Piano */}
          <div style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: isPro ? '#c9a84c' : isTrial ? 'rgba(201,168,76,0.2)' : 'rgba(255,255,255,0.1)', color: isPro ? '#0f0e1a' : '#c9a84c' }}>
            {isPro ? '⭐ PRO' : isTrial ? `🎯 Trial — ${trialDaysLeft}gg` : 'FREE'}
          </div>
          <button onClick={logout} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.6)', padding: '6px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>Esci</button>
        </div>
      </div>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 20px' }}>
        {/* Banner trial/free */}
        {isTrial && trialDaysLeft <= 3 && (
          <div style={{ background: 'linear-gradient(135deg, #c9a84c, #e8c87a)', borderRadius: 16, padding: '20px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#0f0e1a' }}>La tua prova scade tra {trialDaysLeft} giorni</div>
              <div style={{ fontSize: 14, color: 'rgba(15,14,26,0.7)', marginTop: 4 }}>Passa a Pro per continuare senza interruzioni</div>
            </div>
            <button style={{ background: '#0f0e1a', color: '#c9a84c', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>
              Abbonati →
            </button>
          </div>
        )}

        {/* Profilo attivo */}
        <div style={{ background: 'white', borderRadius: 20, padding: '24px', marginBottom: 24, border: '1px solid rgba(26,26,46,0.08)', display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 48 }}>{langInfo.flag}</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: langInfo.color }}>{langInfo.name}</div>
            <div style={{ color: '#6b6b8a', fontSize: 14 }}>{profileInfo.icon} {profileInfo.name} • Livello {profile?.level || 'zero'}</div>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#1a1a2e' }}>{profile?.xp || 0}</div>
            <div style={{ fontSize: 12, color: '#6b6b8a' }}>XP totali</div>
          </div>
        </div>

        {/* Lezioni */}
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 16, color: '#1a1a2e' }}>Le tue lezioni</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {lessons.map((lesson, idx) => {
            const locked = lesson.locked && !isPro && !isTrial;
            return (
              <div key={lesson.id} onClick={() => !locked && onOpenLesson(lesson)}
                style={{ background: 'white', border: `2px solid ${locked ? 'rgba(26,26,46,0.08)' : 'rgba(201,168,76,0.2)'}`, borderRadius: 16, padding: '20px 24px', cursor: locked ? 'not-allowed' : 'pointer', opacity: locked ? 0.6 : 1, display: 'flex', alignItems: 'center', gap: 16, transition: 'all 0.2s', boxShadow: locked ? 'none' : '0 2px 12px rgba(201,168,76,0.1)' }}
                onMouseOver={e => { if (!locked) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; }}>
                <div style={{ fontSize: 32, width: 48, textAlign: 'center' }}>{locked ? '🔒' : lesson.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{lesson.title}</div>
                  <div style={{ fontSize: 13, color: '#6b6b8a' }}>{lesson.description}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#c9a84c' }}>+{lesson.xp} XP</div>
                  <div style={{ fontSize: 12, color: '#6b6b8a' }}>{lesson.duration}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* AI Tutor */}
        <div style={{ marginTop: 32, background: 'linear-gradient(135deg, #0f0e1a, #1a1a2e)', borderRadius: 20, padding: '28px 24px', color: 'white', display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 48 }}>🤖</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: '#c9a84c', marginBottom: 6 }}>AI Tutor</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>Conversa con il tuo tutor AI personale. Corregge, spiega, risponde alle tue domande.</div>
          </div>
          <button onClick={() => onOpenLesson({ id: 'ai_tutor', type: 'tutor', title: 'AI Tutor', lang })}
            style={{ background: '#c9a84c', color: '#0f0e1a', border: 'none', borderRadius: 12, padding: '12px 20px', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}>
            Apri tutor →
          </button>
        </div>
      </div>
    </div>
  );
}
