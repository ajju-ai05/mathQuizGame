import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import PlayerList from '../components/PlayerList';
import SettingsPanel from '../components/SettingsPanel';

export default function LobbyPage() {
  const { roomCode, players, isHost, username, socketId, startGame, leaveRoom, error, roomSettings, updateSettings } = useGame();
  const navigate = useNavigate();

  useEffect(() => { if (!roomCode) navigate('/'); }, [roomCode, navigate]);

  function copyCode() { navigator.clipboard?.writeText(roomCode).catch(() => {}); }

  function handleLeave() {
    if (window.confirm('Leave the room?')) { leaveRoom(); }
  }

  function handleStart() { startGame(roomSettings); }

  return (
    <div className="page">
      <div className="container">
        <div className="logo">
          <div className="logo-icon">➗</div>
          <span className="logo-text">MathQuiz</span>
        </div>

        <div className="card">
          {error && <div className="error-banner">⚠ {error}</div>}

          <div className="room-code-box">
            <div className="label">Share this code</div>
            <div className="code">{roomCode}</div>
          </div>

          <button id="btn-copy-code" className="btn btn--secondary" style={{ marginBottom: '1.25rem' }} onClick={copyCode}>
            📋 Copy Room Code
          </button>

          <div className="flex justify-between align-center" style={{ marginBottom: '0.75rem' }}>
            <h2>Players ({players.length}/8)</h2>
            <span className="text-muted">{isHost ? 'You are the host' : 'Waiting for host…'}</span>
          </div>

          <PlayerList players={players} socketId={socketId} username={username} />

          {/* Settings */}
          <SettingsPanel
            settings={roomSettings}
            onChange={isHost ? updateSettings : null}
            readOnly={!isHost}
          />

          {/* Host controls */}
          {isHost && (
            <>
              {players.length < 2 && <p className="waiting-meta">Waiting for at least 2 players to start…</p>}
              <button id="btn-start-game" className="btn btn--success" onClick={handleStart} disabled={players.length < 2}>
                ▶ Start Game
              </button>
            </>
          )}

          {!isHost && (
            <p className="waiting-meta" style={{ marginTop: '0.75rem' }}>
              ⏳ Waiting for the host to start the game…
            </p>
          )}

          {/* Leave */}
          <button id="btn-leave-lobby" className="btn btn--secondary" onClick={handleLeave} style={{ marginTop: '0.75rem' }}>
            🚪 Leave Room
          </button>
        </div>
      </div>
    </div>
  );
}
