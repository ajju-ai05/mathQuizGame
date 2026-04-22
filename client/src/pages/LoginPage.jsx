import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useGame } from '../context/GameContext';

export default function LoginPage() {
  const { createRoom, joinRoom, error } = useGame();
  const location = useLocation();

  // Pre-fill username if coming from auth page
  const savedUser = (() => {
    try { return JSON.parse(localStorage.getItem('mq_user') || 'null'); } catch { return null; }
  })();
  const prefilled = location.state?.username || savedUser?.username || '';

  const [tab, setTab] = useState('create');
  const [name, setName] = useState(prefilled);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const trimName = name.trim();
  const trimCode = code.trim();

  function handleCreate(e) {
    e.preventDefault();
    if (!trimName) return;
    setLoading(true);
    createRoom(trimName);
  }

  function handleJoin(e) {
    e.preventDefault();
    if (!trimName || trimCode.length < 6) return;
    setLoading(true);
    joinRoom(trimName, trimCode);
  }

  return (
    <div className="page">
      <div className="container">
        <div className="logo">
          <div className="logo-icon">➗</div>
          <span className="logo-text">MathQuiz</span>
        </div>

        <div className="card">
          {error && <div className="error-banner">⚠ {error}</div>}

          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab-btn ${tab === 'create' ? 'active' : ''}`}
              onClick={() => { setTab('create'); setLoading(false); }}
            >
              🎮 Create Room
            </button>
            <button
              className={`tab-btn ${tab === 'join' ? 'active' : ''}`}
              onClick={() => { setTab('join'); setLoading(false); }}
            >
              🔗 Join Room
            </button>
          </div>

          <form onSubmit={tab === 'create' ? handleCreate : handleJoin}>
            {/* Username */}
            <div className="field">
              <label htmlFor="username">Your Name</label>
              <input
                id="username"
                className="input"
                type="text"
                placeholder="Enter your username"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={20}
                autoComplete="off"
                autoFocus
              />
            </div>

            {/* Room code (join only) */}
            {tab === 'join' && (
              <div className="field">
                <label htmlFor="roomcode">Room Code</label>
                <input
                  id="roomcode"
                  className="input input--code"
                  type="text"
                  placeholder="ABC123"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  autoComplete="off"
                />
              </div>
            )}

            <button
              id={tab === 'create' ? 'btn-create-room' : 'btn-join-room'}
              className="btn btn--primary"
              type="submit"
              disabled={
                loading ||
                !trimName ||
                (tab === 'join' && trimCode.length < 6)
              }
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Connecting…
                </>
              ) : tab === 'create' ? (
                '🚀 Create Room'
              ) : (
                '🎯 Join Room'
              )}
            </button>
          </form>

          <p className="text-muted text-center mt-2">
            Up to 8 players · 10 questions · 30 seconds each
          </p>
        </div>
      </div>
    </div>
  );
}
