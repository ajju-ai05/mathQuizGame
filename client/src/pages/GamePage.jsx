import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import Timer from '../components/Timer';
import Leaderboard from '../components/Leaderboard';

export default function GamePage() {
  const { question, answerResult, leaderboard, questionEnd, phase, submitAnswer, roomCode, username, gameSettings, leaveRoom } = useGame();
  const navigate = useNavigate();

  const [selected, setSelected]         = useState(null);   // locked answer
  const [pending, setPending]           = useState(null);   // submit-mode: chosen but not yet confirmed
  const [countdown, setCountdown]       = useState(3);

  const toastRef = useRef(null);

  const isSubmitMode = gameSettings?.mode === 'submit';

  useEffect(() => { if (!roomCode) navigate('/'); }, [roomCode, navigate]);

  // Reset on new question
  useEffect(() => { if (question) { setSelected(null); setPending(null); } }, [question?.index]);

  // Countdown overlay
  useEffect(() => {
    if (phase !== 'starting') return;
    setCountdown(3);
    const id = setInterval(() => setCountdown(n => { if (n <= 1) { clearInterval(id); return 0; } return n - 1; }), 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Toast
  useEffect(() => {
    if (!answerResult) return;
    const el = toastRef.current;
    if (!el) return;
    el.classList.add('show');
    const id = setTimeout(() => el.classList.remove('show'), 2200);
    return () => clearTimeout(id);
  }, [answerResult]);

  function handleAnswerClick(idx) {
    if (selected !== null || phase !== 'question') return;
    if (isSubmitMode) {
      setPending(idx === pending ? null : idx); // toggle
    } else {
      setSelected(idx);
      submitAnswer(idx);
    }
  }

  function handleSubmitConfirm() {
    if (pending === null || selected !== null) return;
    setSelected(pending);
    setPending(null);
    submitAnswer(pending);
  }

  function handleLeave() {
    if (window.confirm('Leave the game? Your progress will be lost.')) {
      leaveRoom();
    }
  }

  function getAnswerClass(idx) {
    const correctIdx = questionEnd?.correctIndex ?? answerResult?.correctIndex;
    if (phase === 'reveal' || (answerResult && selected !== null)) {
      if (idx === correctIdx) return 'correct';
      if (idx === selected)   return 'wrong';
      return '';
    }
    if (idx === selected) return 'correct';
    if (idx === pending)  return 'pending';
    return '';
  }

  // ── Overlays ───────────────────────────────────────────────────────────────
  if (phase === 'starting') {
    return (
      <div className="overlay">
        <p style={{ color: 'var(--text-2)', letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: '0.82rem' }}>Get Ready!</p>
        <div className="countdown-num" key={countdown}>{countdown || '🚀'}</div>
        <p style={{ color: 'var(--text-2)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
          {gameSettings?.mode === 'submit' ? '✔ Submit mode — select then confirm' : '⚡ Quick mode — click to answer'}
        </p>
      </div>
    );
  }

  if (!question) {
    return <div className="overlay"><div className="spinner" /><p className="text-muted">Loading…</p></div>;
  }

  const locked = selected !== null || phase === 'reveal';

  return (
    <div className="page" style={{ padding: '1rem 1.25rem', justifyContent: 'flex-start', paddingTop: '1.25rem' }}>
      {/* Toast */}
      <div ref={toastRef} className={`result-toast ${answerResult?.correct ? 'correct-toast' : 'wrong-toast'}`}>
        {answerResult?.correct
          ? `✓ Correct! +${answerResult.points} pts`
          : `✗ Wrong! Answer: ${answerResult ? question.choices[answerResult.correctIndex] : '?'}`}
      </div>



      {/* Top bar: mode badge + leave button */}
      <div className="game-topbar">
        <span className="mode-badge">
          {isSubmitMode ? '✔ Submit Mode' : '⚡ Quick Mode'}
        </span>
        <button className="btn btn--secondary btn--sm leave-btn" onClick={handleLeave}>
          🚪 Leave
        </button>
      </div>

      <div className="game-layout">
        {/* Question panel */}
        <div className="question-panel card">
          <div className="question-header">
            <div>
              <span className="question-progress">Question {question.index + 1} / {question.total}</span>
              <div className="progress-bar-wrap" style={{ width: 160 }}>
                <div className="progress-bar-fill" style={{ width: `${((question.index + 1) / question.total) * 100}%` }} />
              </div>
            </div>
            <Timer key={question.index} duration={question.timeLimit} running={phase === 'question'} />
          </div>

          <div className="question-text">
            <div className="eq">{question.question}</div>
          </div>

          <div className="answers-grid">
            {question.choices.map((choice, idx) => (
              <button
                key={idx}
                id={`answer-${idx}`}
                className={`answer-btn ${getAnswerClass(idx)}`}
                onClick={() => handleAnswerClick(idx)}
                disabled={locked}
              >
                {choice}
              </button>
            ))}
          </div>

          {/* Submit mode confirm button */}
          {isSubmitMode && pending !== null && !locked && (
            <button className="btn btn--primary" style={{ marginTop: '1rem' }} onClick={handleSubmitConfirm}>
              ✔ Submit Answer
            </button>
          )}

          {/* Status messages */}
          {phase === 'reveal' && (
            <p className="text-muted text-center" style={{ marginTop: '1rem', fontSize: '0.88rem' }}>⏱ Next question coming up…</p>
          )}
          {selected !== null && phase === 'question' && !answerResult && (
            <p className="text-muted text-center" style={{ marginTop: '1rem', fontSize: '0.88rem' }}>✓ Submitted — waiting for others…</p>
          )}
          {isSubmitMode && pending === null && selected === null && phase === 'question' && (
            <p className="text-muted text-center" style={{ marginTop: '1rem', fontSize: '0.88rem' }}>Select an answer then press Submit</p>
          )}
        </div>

        {/* Leaderboard */}
        <div className="leaderboard-panel">
          <Leaderboard scores={leaderboard} currentUsername={username} />
        </div>
      </div>
    </div>
  );
}
