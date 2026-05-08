import React, { useState } from 'react';
import { createProfile, updateProfile, getProfile } from '../firebase.js';

const LANGUAGES = [
  { id: 'ko', flag: '🇰🇷', name: '한국어', roman: 'Coreano', color: '#e74c3c' },
  { id: 'ja', flag: '🇯🇵', name: '日本語', roman: 'Giapponese', color: '#e67e22' },
  { id: 'zh', flag: '🇨🇳', name: '中文', roman: 'Cinese', color: '#c0392b' },
  { id: 'th', flag: '🇹🇭', name: 'ภาษาไทย', roman: 'Thailandese', color: '#8e44ad' },
];

const PROFILES = [
  { id: 'drama', icon: '🎬', name: 'Drama & Pop', desc: 'K-drama, anime, serie asiatiche, K-pop' },
  { id: 'business', icon: '💼', name: 'Business', desc: 'Riunioni, email, presentazioni formali' },
  { id: 'daily', icon: '🌏', name: 'Quotidiano', desc: 'Viaggi, shopping, vita di tutti i giorni' },
  { id: 'academic', icon: '📚', name: 'Studio', desc: 'Universitario, testi accademici, formale' },
];

const LEVELS = [
  { id: 'zero', icon: '🌱', name: 'Assoluto principiante', desc: 'Non so nulla di questa lingua' },
  { id: 'basic', icon: '🌿', name: 'Qualche base', desc: 'Conosco qualche parola o frase' },
  { id: 'intermediate', icon: '🌳', name: 'Intermedio', desc: 'Capisco le basi ma voglio migliorare' },
];

export default function Onboarding({ user, onComplete }) {
  const [step, setStep] = useState(0); // 0=lingua, 1=profilo, 2=livello
  const [lang, setLang] = useState(null);
  const [profile, setProfile] = useState(null);
  const [level, setLevel] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    setLoading(true);
    await updateProfile(user.uid, { selectedLanguage: lang, learningProfile: profile, level });
    const p = await getProfile(user.uid);
    onComplete(p);
  };

  const Card = ({ selected, onClick, children }) => (
    <div onClick={onClick} style={{ border: `2px solid ${selected ? '#c9a84c' : 'rgba(26,26,46,0.12)'}`, borderRadius: 16, padding: '20px 16px', cursor: 'pointer', background: selected ? 'rgba(201,168,76,0.06)' : 'white', transition: 'all 0.2s', textAlign: 'center' }}>
      {children}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#0f0e1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#faf8f3', borderRadius: 24, padding: '40px 32px', width: '100%', maxWidth: 560 }}>
        {/* Progress */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 36 }}>
          {[0,1,2].map(i => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? '#c9a84c' : 'rgba(26,26,46,0.12)', transition: 'background 0.3s' }} />
          ))}
        </div>

        {step === 0 && (
          <>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, marginBottom: 8 }}>Quale lingua vuoi imparare?</div>
            <div style={{ color: '#6b6b8a', marginBottom: 28 }}>Puoi cambiare lingua in qualsiasi momento.</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {LANGUAGES.map(l => (
                <Card key={l.id} selected={lang === l.id} onClick={() => setLang(l.id)}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>{l.flag}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: l.color, marginBottom: 4 }}>{l.name}</div>
                  <div style={{ fontSize: 13, color: '#6b6b8a' }}>{l.roman}</div>
                </Card>
              ))}
            </div>
            <button onClick={() => setStep(1)} disabled={!lang} style={{ marginTop: 24, width: '100%', padding: 15, background: lang ? '#1a1a2e' : 'rgba(26,26,46,0.2)', color: lang ? '#c9a84c' : '#6b6b8a', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: lang ? 'pointer' : 'not-allowed', fontFamily: 'var(--font-display)' }}>
              Avanti →
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, marginBottom: 8 }}>Qual è il tuo obiettivo?</div>
            <div style={{ color: '#6b6b8a', marginBottom: 28 }}>Il tuo percorso sarà personalizzato in base a questo.</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {PROFILES.map(p => (
                <Card key={p.id} selected={profile === p.id} onClick={() => setProfile(p.id)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left' }}>
                    <div style={{ fontSize: 28 }}>{p.icon}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{p.name}</div>
                      <div style={{ fontSize: 13, color: '#6b6b8a' }}>{p.desc}</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <button onClick={() => setStep(0)} style={{ flex: 1, padding: 15, background: 'transparent', border: '2px solid rgba(26,26,46,0.12)', borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>← Indietro</button>
              <button onClick={() => setStep(2)} disabled={!profile} style={{ flex: 2, padding: 15, background: profile ? '#1a1a2e' : 'rgba(26,26,46,0.2)', color: profile ? '#c9a84c' : '#6b6b8a', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: profile ? 'pointer' : 'not-allowed', fontFamily: 'var(--font-display)' }}>
                Avanti →
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, marginBottom: 8 }}>Qual è il tuo livello?</div>
            <div style={{ color: '#6b6b8a', marginBottom: 28 }}>Sii onesto — è solo per calibrare le lezioni.</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {LEVELS.map(l => (
                <Card key={l.id} selected={level === l.id} onClick={() => setLevel(l.id)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left' }}>
                    <div style={{ fontSize: 28 }}>{l.icon}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{l.name}</div>
                      <div style={{ fontSize: 13, color: '#6b6b8a' }}>{l.desc}</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <button onClick={() => setStep(1)} style={{ flex: 1, padding: 15, background: 'transparent', border: '2px solid rgba(26,26,46,0.12)', borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>← Indietro</button>
              <button onClick={handleFinish} disabled={!level || loading} style={{ flex: 2, padding: 15, background: level ? '#c9a84c' : 'rgba(26,26,46,0.2)', color: level ? '#1a1a2e' : '#6b6b8a', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: level ? 'pointer' : 'not-allowed', fontFamily: 'var(--font-display)' }}>
                {loading ? '...' : 'Inizia il viaggio 道'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
