// Deterministic avatar color based on username
function avatarClass(username) {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `av-${Math.abs(hash) % 8}`;
}

function initials(name) {
  return name.slice(0, 2).toUpperCase();
}

export default function PlayerList({ players, socketId, username }) {
  return (
    <div className="player-list">
      {players.map((p) => {
        const isYou = p.username === username;
        const isHost = p.id === players[0]?.id; // server puts host first? 
        // Actually host is tracked in context — we pass a prop if needed
        return (
          <div key={p.id} className="player-item">
            <div className={`player-avatar ${avatarClass(p.username)}`}>
              {initials(p.username)}
            </div>
            <span className="player-name">{p.username}</span>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {isYou  && <span className="badge badge--you">You</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
