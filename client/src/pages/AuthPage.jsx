import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');   // login | signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (tab === 'signup' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    // Mock auth — store in localStorage and continue
    const username = tab === 'signup' ? name.trim() : email.split('@')[0];
    localStorage.setItem('mq_user', JSON.stringify({ email: email.trim(), username }));

    setTimeout(() => {
      navigate('/play', { state: { username } });
    }, 800);
  }

  function handleSkip() {
    localStorage.removeItem('mq_user');
    navigate('/play');
  }

  return (
    <div className="page">
      <div className="container">
        {/* Brand */}
        <div className="logo">
          <div className="logo-icon">➗</div>
          <span className="logo-text">MathQuiz</span>
        </div>

        <p className="text-muted text-center mb-2" style={{ marginBottom: '1.5rem' }}>
          Real-time multiplayer math battles
        </p>

        <div className="card">
          {error && <div className="error-banner">⚠ {error}</div>}

          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab-btn ${tab === 'login' ? 'active' : ''}`}
              onClick={() => { setTab('login'); setError(''); }}
            >
              Sign In
            </button>
            <button
              className={`tab-btn ${tab === 'signup' ? 'active' : ''}`}
              onClick={() => { setTab('signup'); setError(''); }}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Name (signup only) */}
            {tab === 'signup' && (
              <div className="field">
                <label htmlFor="auth-name">Display Name</label>
                <input
                  id="auth-name"
                  className="input"
                  type="text"
                  placeholder="How others will see you"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={20}
                  autoFocus={tab === 'signup'}
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                className="input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus={tab === 'login'}
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                className="input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              id="btn-auth-submit"
              className="btn btn--primary"
              type="submit"
              disabled={loading}
              style={{ marginTop: '0.5rem' }}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  {tab === 'login' ? 'Signing in…' : 'Creating account…'}
                </>
              ) : tab === 'login' ? (
                '→ Sign In'
              ) : (
                '→ Create Account'
              )}
            </button>
          </form>

          {/* Divider + Skip */}
          <div className="divider">or</div>

          <button
            id="btn-skip-auth"
            className="btn btn--secondary"
            onClick={handleSkip}
          >
            Continue as Guest
          </button>


        </div>
      </div>
    </div>
  );
}
