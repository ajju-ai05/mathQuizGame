import { useGame } from '../context/GameContext';

const TIME_OPTIONS       = [15, 30, 60];
const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard'];
const MODE_OPTIONS       = ['quick', 'submit'];
const COUNT_OPTIONS      = [5, 10, 15, 20];

const DIFF_LABELS = { easy: '😊 Easy', medium: '🔥 Medium', hard: '💀 Hard' };
const MODE_LABELS = { quick: '⚡ Quick', submit: '✔ Submit' };

export default function SettingsPanel({ settings, onChange, readOnly }) {
  function set(key, val) {
    if (!readOnly && onChange) onChange({ ...settings, [key]: val });
  }

  return (
    <div className="settings-panel">
      <div className="settings-title">⚙ Game Settings {readOnly && <span className="settings-readonly">(host controls)</span>}</div>

      <div className="setting-row">
        <span className="setting-label">⏱ Time / question</span>
        <div className="option-group">
          {TIME_OPTIONS.map(t => (
            <button key={t} className={`option-btn ${settings.timeLimit === t ? 'active' : ''}`}
              onClick={() => set('timeLimit', t)} disabled={readOnly}>
              {t}s
            </button>
          ))}
        </div>
      </div>

      <div className="setting-row">
        <span className="setting-label">📚 Difficulty</span>
        <div className="option-group">
          {DIFFICULTY_OPTIONS.map(d => (
            <button key={d} className={`option-btn ${settings.difficulty === d ? 'active' : ''}`}
              onClick={() => set('difficulty', d)} disabled={readOnly}>
              {DIFF_LABELS[d]}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-row">
        <span className="setting-label">🎮 Answer mode</span>
        <div className="option-group">
          {MODE_OPTIONS.map(m => (
            <button key={m} className={`option-btn ${settings.mode === m ? 'active' : ''}`}
              onClick={() => set('mode', m)} disabled={readOnly}>
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-row">
        <span className="setting-label">❓ Questions</span>
        <div className="option-group">
          {COUNT_OPTIONS.map(n => (
            <button key={n} className={`option-btn ${settings.questionCount === n ? 'active' : ''}`}
              onClick={() => set('questionCount', n)} disabled={readOnly}>
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="settings-legend">
        <span>⚡ Quick — click to answer instantly</span>
        <span>✔ Submit — select then confirm</span>
      </div>
    </div>
  );
}
