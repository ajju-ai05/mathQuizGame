import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function ResultsPage() {
  const { finalScores, isHost, playAgain, roomCode, username } = useGame();
  const navigate = useNavigate();

  // Guard
  useEffect(() => {
    if (!roomCode) navigate('/');
  }, [roomCode, navigate]);

  if (!finalScores.length) return null;

  const winner = finalScores[0];
  const isWinner = winner.username === username;

  return (
    <div className="page">
      <div className="container">
        <div className="logo">
          <div className="logo-icon">🏆</div>
          <span className="logo-text">Results</span>
        </div>

        <div className="card">
          {/* Winner headline */}
          <div className="text-center mb-2" style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
              {isWinner ? '🎉' : '🏁'}
            </div>
            <h1 style={{ marginBottom: '0.25rem' }}>
              {isWinner ? 'You Won!' : `${winner.username} Wins!`}
            </h1>
            <p className="text-muted">
              {isWinner
                ? 'Amazing! You topped the leaderboard!'
                : `Better luck next time, ${username}!`}
            </p>
          </div>

          {/* Podium */}
          <div style={{ marginBottom: '1.5rem' }}>
            {finalScores.map((p, i) => (
              <div
                key={p.username}
                className={`podium-row ${i === 0 ? 'first' : ''}`}
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <span className="podium-emoji">
                  {MEDALS[i] || `${i + 1}.`}
                </span>
                <span className="podium-name">
                  {p.username}
                  {p.username === username && (
                    <span className="badge badge--you" style={{ marginLeft: '0.5rem' }}>You</span>
                  )}
                </span>
                <span className="podium-score">{p.score.toLocaleString()} pts</span>
              </div>
            ))}
          </div>

          {/* Actions */}
          {isHost ? (
            <button id="btn-play-again" className="btn btn--primary" onClick={playAgain}>
              🔄 Play Again
            </button>
          ) : (
            <p className="text-muted text-center">
              ⏳ Waiting for host to start a new game…
            </p>
          )}

          <button
            id="btn-leave-game"
            className="btn btn--secondary mt-2"
            style={{ marginTop: '0.75rem' }}
            onClick={() => navigate('/')}
          >
            🚪 Leave Game
          </button>
        </div>
      </div>
    </div>
  );
}
