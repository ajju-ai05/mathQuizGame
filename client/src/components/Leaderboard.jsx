const RANK_ICONS = ['👑', '🥈', '🥉'];

export default function Leaderboard({ scores, currentUsername }) {
  if (!scores.length) {
    return (
      <div className="leaderboard">
        <div className="leaderboard-header">🏆 Leaderboard</div>
        <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-3)', fontSize: '0.85rem' }}>
          Scores will appear here
        </div>
      </div>
    );
  }

  return (
    <div className="leaderboard">
      <div className="leaderboard-header">🏆 Live Scores</div>
      {scores.map((p, i) => (
        <div
          key={p.username}
          className="leaderboard-row"
          style={p.username === currentUsername ? { background: 'var(--purple-dim)' } : {}}
        >
          <span className={`leaderboard-rank ${i < 3 ? `rank-${i + 1}` : ''}`}>
            {RANK_ICONS[i] || `${i + 1}`}
          </span>
          <span className="leaderboard-name">
            {p.username}
            {p.username === currentUsername && (
              <span style={{ marginLeft: '0.4rem', fontSize: '0.7rem', color: 'var(--purple-light)', fontWeight: 700 }}>
                (you)
              </span>
            )}
          </span>
          <span className="leaderboard-score">{p.score.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}
