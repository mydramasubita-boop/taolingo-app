import React, { useState, useRef, useEffect } from 'react';
import { saveProgress, updateProfile, getProfile } from '../firebase.js';

const LESSON_DATA = {
  ko_1: {
    title: 'Saluti di base — Coreano',
    vocab: [
      { word: '안녕하세요', reading: 'Annyeonghaseyo', meaning: 'Ciao (formale)', example: '안녕하세요! Come stai?' },
      { word: '감사합니다', reading: 'Gamsahamnida', meaning: 'Grazie (formale)', example: 'Grazie mille!' },
      { word: '네', reading: 'Ne', meaning: 'Sì', example: '네, capisco.' },
      { word: '아니요', reading: 'Aniyo', meaning: 'No', example: '아니요, non lo so.' },
      { word: '죄송합니다', reading: 'Joesonghamnida', meaning: 'Mi dispiace (formale)', example: 'Mi scuso tanto.' },
    ],
    quiz: [
      { question: 'Come si dice "Ciao" in coreano (formale)?', answers: ['안녕하세요', '감사합니다', '네', '아니요'], correct: 0 },
      { question: 'Cosa significa "감사합니다"?', answers: ['Ciao', 'Grazie', 'Sì', 'No'], correct: 1 },
      { question: 'Come si dice "Sì" in coreano?', answers: ['아니요', '죄송합니다', '네', '안녕하세요'], correct: 2 },
    ]
  },
  ja_1: {
    title: 'Saluti di base — Giapponese',
    vocab: [
      { word: 'おはようございます', reading: 'Ohayou gozaimasu', meaning: 'Buongiorno (formale)', example: 'Buongiorno!' },
      { word: 'こんにちは', reading: 'Konnichiwa', meaning: 'Buon pomeriggio / Ciao', example: 'Ciao, come stai?' },
      { word: 'ありがとう', reading: 'Arigatou', meaning: 'Grazie', example: 'Grazie!' },
      { word: 'はい', reading: 'Hai', meaning: 'Sì', example: 'Sì, capisco.' },
      { word: 'いいえ', reading: 'Iie', meaning: 'No', example: 'No, grazie.' },
    ],
    quiz: [
      { question: 'Come si dice "Ciao" in giapponese?', answers: ['おはようございます', 'こんにちは', 'ありがとう', 'はい'], correct: 1 },
      { question: 'Cosa significa "ありがとう"?', answers: ['Ciao', 'Buongiorno', 'Grazie', 'No'], correct: 2 },
    ]
  },
};

const DEFAULT_LESSON = {
  title: 'Lezione',
  vocab: [{ word: '안녕', reading: 'Annyeong', meaning: 'Ciao (informale)', example: '안녕! Ciao amico!' }],
  quiz: [{ question: 'Cosa significa "안녕"?', answers: ['Grazie', 'Ciao', 'Sì', 'No'], correct: 1 }],
};

export default function Lesson({ lesson, user, profile, onComplete, onBack }) {
  const [phase, setPhase] = useState('vocab'); // vocab | quiz | tutor | complete
  const [vocabIdx, setVocabIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const messagesEndRef = useRef(null);

  const isTutor = lesson.type === 'tutor';
  const data = LESSON_DATA[lesson.id] || DEFAULT_LESSON;
  const vocab = data.vocab || [];
  const quiz = data.quiz || [];
  const langName = { ko: 'coreano', ja: 'giapponese', zh: 'cinese', th: 'thailandese' }[lesson.lang || profile?.selectedLanguage] || 'coreano';
  const profileName = { drama: 'Drama & Pop', business: 'Business', daily: 'Quotidiano', academic: 'Studio' }[profile?.learningProfile] || 'quotidiano';

  useEffect(() => {
    if (isTutor) {
      setPhase('tutor');
      setMessages([{ role: 'assistant', text: `Ciao! Sono il tuo tutor di ${langName}. Puoi chiedermi qualsiasi cosa — grammatica, pronuncia, frasi da drama, vocabolario per il lavoro. Come posso aiutarti oggi? 😊` }]);
    }
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loadingAI) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(m => [...m, { role: 'user', text: userMsg }]);
    setLoadingAI(true);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 500,
          system: `Sei un tutor esperto di ${langName} su TaoLingo. L'utente sta imparando ${langName} con profilo "${profileName}". Rispondi in italiano in modo amichevole, conciso e didattico. Usa esempi pratici. Quando mostri parole in ${langName}, usa sempre anche la traslitterazione e il significato in italiano. Rispondi in massimo 3-4 frasi.`,
          messages: [
            ...messages.map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text })),
            { role: 'user', content: userMsg }
          ]
        })
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || 'Mi dispiace, non ho capito. Riprova!';
      setMessages(m => [...m, { role: 'assistant', text: reply }]);
    } catch (e) {
      setMessages(m => [...m, { role: 'assistant', text: 'Errore di connessione. Riprova tra poco.' }]);
    }
    setLoadingAI(false);
  };

  const handleAnswer = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === quiz[quizIdx].correct) setScore(s => s + 1);
  };

  const nextQuiz = () => {
    setSelected(null);
    if (quizIdx + 1 < quiz.length) setQuizIdx(q => q + 1);
    else {
      setPhase('complete');
      saveProgress(user.uid, lesson.id, { completed: true, score, total: quiz.length });
      updateProfile(user.uid, { xp: (profile?.xp || 0) + lesson.xp });
    }
  };

  // ── TUTOR ──
  if (phase === 'tutor') return (
    <div style={{ minHeight: '100vh', background: '#0f0e1a', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onBack} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>← Torna</button>
        <div style={{ fontFamily: 'var(--font-display)', color: '#c9a84c', fontSize: 18 }}>🤖 AI Tutor — {langName}</div>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{ maxWidth: '75%', padding: '14px 18px', borderRadius: 16, background: m.role === 'user' ? '#c9a84c' : '#1a1a2e', color: m.role === 'user' ? '#0f0e1a' : 'white', fontSize: 15, lineHeight: 1.6 }}>
              {m.text}
            </div>
          </div>
        ))}
        {loadingAI && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ padding: '14px 18px', borderRadius: 16, background: '#1a1a2e', color: 'rgba(255,255,255,0.5)' }}>...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', gap: 12 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder={`Chiedi qualcosa sul ${langName}...`}
          style={{ flex: 1, padding: '14px 18px', background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12, color: 'white', fontFamily: 'var(--font-body)', fontSize: 15, outline: 'none' }} />
        <button onClick={sendMessage} disabled={loadingAI || !input.trim()} style={{ background: '#c9a84c', color: '#0f0e1a', border: 'none', borderRadius: 12, padding: '14px 20px', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
          Invia
        </button>
      </div>
    </div>
  );

  // ── VOCABOLARIO ──
  if (phase === 'vocab') {
    const v = vocab[vocabIdx];
    return (
      <div style={{ minHeight: '100vh', background: '#faf8f3', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div style={{ width: '100%', maxWidth: 500 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
            <button onClick={onBack} style={{ background: 'transparent', border: '2px solid rgba(26,26,46,0.12)', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>← Esci</button>
            <div style={{ flex: 1 }}>
              <div style={{ height: 6, background: 'rgba(26,26,46,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${((vocabIdx) / vocab.length) * 100}%`, background: '#c9a84c', borderRadius: 3, transition: 'width 0.3s' }} />
              </div>
            </div>
            <div style={{ fontSize: 13, color: '#6b6b8a' }}>{vocabIdx + 1}/{vocab.length}</div>
          </div>

          <div style={{ background: 'white', borderRadius: 24, padding: '48px 32px', textAlign: 'center', boxShadow: '0 8px 40px rgba(26,26,46,0.1)', marginBottom: 24 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 56, color: '#1a1a2e', marginBottom: 16 }}>{v.word}</div>
            <div style={{ fontSize: 20, color: '#c9a84c', fontWeight: 600, marginBottom: 8 }}>{v.reading}</div>
            <div style={{ fontSize: 18, color: '#6b6b8a', marginBottom: 24 }}>{v.meaning}</div>
            <div style={{ background: '#faf8f3', borderRadius: 12, padding: '16px 20px', fontSize: 14, color: '#1a1a2e', fontStyle: 'italic' }}>💬 {v.example}</div>
          </div>

          <button onClick={() => { if (vocabIdx + 1 < vocab.length) setVocabIdx(i => i + 1); else setPhase('quiz'); }}
            style={{ width: '100%', padding: 18, background: '#1a1a2e', color: '#c9a84c', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-display)' }}>
            {vocabIdx + 1 < vocab.length ? 'Parola successiva →' : 'Inizia il quiz →'}
          </button>
        </div>
      </div>
    );
  }

  // ── QUIZ ──
  if (phase === 'quiz') {
    const q = quiz[quizIdx];
    return (
      <div style={{ minHeight: '100vh', background: '#faf8f3', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div style={{ width: '100%', maxWidth: 500 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
            <div style={{ fontSize: 13, color: '#6b6b8a' }}>Quiz {quizIdx + 1}/{quiz.length}</div>
            <div style={{ flex: 1, height: 6, background: 'rgba(26,26,46,0.1)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(quizIdx / quiz.length) * 100}%`, background: '#c9a84c', borderRadius: 3 }} />
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: 20, padding: '32px', marginBottom: 20, boxShadow: '0 4px 20px rgba(26,26,46,0.08)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 28, color: '#1a1a2e' }}>{q.question}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {q.answers.map((ans, i) => {
                let bg = 'rgba(26,26,46,0.04)';
                let border = 'rgba(26,26,46,0.12)';
                let color = '#1a1a2e';
                if (selected !== null) {
                  if (i === q.correct) { bg = 'rgba(46,204,138,0.1)'; border = '#2ecc8a'; color = '#1a6b4a'; }
                  else if (i === selected && selected !== q.correct) { bg = 'rgba(192,57,43,0.1)'; border = '#c0392b'; color = '#c0392b'; }
                }
                return (
                  <button key={i} onClick={() => handleAnswer(i)}
                    style={{ padding: '16px 20px', borderRadius: 12, border: `2px solid ${border}`, background: bg, color, fontSize: 16, fontWeight: 500, cursor: selected === null ? 'pointer' : 'default', fontFamily: 'var(--font-body)', textAlign: 'left', transition: 'all 0.2s' }}>
                    {ans}
                  </button>
                );
              })}
            </div>
          </div>

          {selected !== null && (
            <button onClick={nextQuiz} style={{ width: '100%', padding: 18, background: '#1a1a2e', color: '#c9a84c', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-display)' }}>
              {quizIdx + 1 < quiz.length ? 'Prossima domanda →' : 'Completa lezione ✓'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── COMPLETE ──
  return (
    <div style={{ minHeight: '100vh', background: '#0f0e1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#faf8f3', borderRadius: 24, padding: '48px 36px', maxWidth: 440, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 8 }}>Lezione completata!</div>
        <div style={{ color: '#6b6b8a', marginBottom: 28 }}>{score}/{quiz.length} risposte corrette</div>
        <div style={{ background: 'rgba(201,168,76,0.1)', border: '2px solid #c9a84c', borderRadius: 16, padding: '20px', marginBottom: 28 }}>
          <div style={{ fontSize: 36, fontWeight: 700, color: '#c9a84c' }}>+{lesson.xp} XP</div>
          <div style={{ fontSize: 14, color: '#6b6b8a' }}>aggiunti al tuo profilo</div>
        </div>
        <button onClick={onComplete} style={{ width: '100%', padding: 18, background: '#1a1a2e', color: '#c9a84c', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-display)' }}>
          Torna alle lezioni →
        </button>
      </div>
    </div>
  );
}
