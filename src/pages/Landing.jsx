import React, { useEffect, useRef } from 'react';

const LANGUAGES = [
  { flag: '🇰🇷', name: '한국어', roman: 'Coreano' },
  { flag: '🇯🇵', name: '日本語', roman: 'Giapponese' },
  { flag: '🇨🇳', name: '中文', roman: 'Cinese' },
  { flag: '🇹🇭', name: 'ภาษาไทย', roman: 'Thailandese' },
];

const PROFILES = [
  { icon: '🎬', name: 'Drama & Pop', desc: 'Frasi da K-drama, anime e serie asiatiche' },
  { icon: '💼', name: 'Business', desc: 'Formale, riunioni, email professionali' },
  { icon: '🌏', name: 'Quotidiano', desc: 'Viaggi, shopping, conversazioni comuni' },
  { icon: '📚', name: 'Studio', desc: 'Universitario, accademico, testi formali' },
];

export default function Landing({ onStart }) {
  return (
    <div style={{ minHeight: '100vh', background: '#0f0e1a', color: 'white', fontFamily: 'var(--font-body)', overflow: 'hidden' }}>

      {/* Hero */}
      <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
        {/* Background pattern */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 20%, rgba(201,168,76,0.12) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(192,57,43,0.08) 0%, transparent 50%)', pointerEvents: 'none' }} />

        {/* Logo */}
        <div style={{ marginBottom: 48 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(48px, 10vw, 96px)', color: '#c9a84c', letterSpacing: 8, lineHeight: 1, marginBottom: 8 }}>道</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 6vw, 52px)', letterSpacing: 6, color: 'white' }}>TaoLingo</div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginTop: 8, letterSpacing: 3, textTransform: 'uppercase' }}>La via verso le lingue asiatiche</div>
        </div>

        {/* Language pills */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 48 }}>
          {LANGUAGES.map(l => (
            <div key={l.name} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 40, padding: '10px 20px', fontSize: 15 }}>
              <span>{l.flag}</span>
              <span style={{ fontFamily: 'var(--font-display)', color: '#c9a84c' }}>{l.name}</span>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>{l.roman}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button onClick={onStart} style={{ background: '#c9a84c', color: '#0f0e1a', border: 'none', borderRadius: 14, padding: '18px 48px', fontSize: 18, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)', marginBottom: 16, transition: 'transform 0.2s' }}
          onMouseOver={e => e.target.style.transform = 'translateY(-2px)'}
          onMouseOut={e => e.target.style.transform = 'translateY(0)'}>
          Inizia gratis — 7 giorni Pro
        </button>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Nessuna carta di credito richiesta</div>

        {/* Scroll hint */}
        <div style={{ position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>
          <span>Scopri di più</span>
          <div style={{ width: 1, height: 40, background: 'rgba(255,255,255,0.2)' }} />
        </div>
      </div>

      {/* Profili */}
      <div style={{ background: '#faf8f3', color: '#1a1a2e', padding: '80px 20px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, marginBottom: 12 }}>Scegli il tuo percorso</div>
            <div style={{ color: '#6b6b8a', fontSize: 16 }}>Non esiste un unico modo di imparare. TaoLingo si adatta al tuo obiettivo.</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
            {PROFILES.map(p => (
              <div key={p.name} style={{ background: 'white', border: '1px solid rgba(26,26,46,0.1)', borderRadius: 16, padding: 24, textAlign: 'center', boxShadow: '0 4px 20px rgba(26,26,46,0.06)' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>{p.icon}</div>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{p.name}</div>
                <div style={{ fontSize: 13, color: '#6b6b8a', lineHeight: 1.5 }}>{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ background: '#0f0e1a', padding: '80px 20px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 32 }}>
          {[
            { icon: '🤖', title: 'AI Tutor', desc: 'Conversa con un tutor AI che corregge, spiega e si adatta al tuo livello' },
            { icon: '🎴', title: 'Flashcard intelligenti', desc: 'Sistema di ripetizione spaziata che ottimizza la memorizzazione' },
            { icon: '🎮', title: 'Gamification', desc: 'XP, streak, badge e sfide giornaliere per mantenere la motivazione' },
            { icon: '📺', title: 'Frasi da drama', desc: 'Impara con frasi reali da K-drama, anime e serie asiatiche' },
          ].map(f => (
            <div key={f.title} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: '#c9a84c', marginBottom: 10 }}>{f.title}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Final CTA */}
      <div style={{ background: '#c9a84c', padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: '#0f0e1a', marginBottom: 16 }}>Inizia il tuo viaggio oggi</div>
        <div style={{ color: 'rgba(15,14,26,0.7)', marginBottom: 28, fontSize: 16 }}>7 giorni di prova Pro gratuita. Poi scegli tu.</div>
        <button onClick={onStart} style={{ background: '#0f0e1a', color: '#c9a84c', border: 'none', borderRadius: 14, padding: '16px 40px', fontSize: 17, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
          Comincia gratis →
        </button>
      </div>

      {/* Footer */}
      <div style={{ background: '#080712', padding: '24px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>
        TaoLingo © 2025 — Valentina Pucillo Serfilippi — Tutti i diritti riservati
      </div>
    </div>
  );
}
