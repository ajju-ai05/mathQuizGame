import { useEffect, useRef, useState } from 'react';

const R = 30; // SVG circle radius
const CIRC = 2 * Math.PI * R;

// Color transitions based on % remaining
function ringColor(ratio) {
  if (ratio > 0.5) return '#10b981'; // green
  if (ratio > 0.25) return '#f59e0b'; // yellow
  return '#ef4444'; // red
}

export default function Timer({ duration, running }) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const startRef = useRef(Date.now());
  const rafRef = useRef(null);

  useEffect(() => {
    setTimeLeft(duration);
    startRef.current = Date.now();

    if (!running) return;

    function tick() {
      const elapsed = (Date.now() - startRef.current) / 1000;
      const remaining = Math.max(0, duration - elapsed);
      setTimeLeft(remaining);
      if (remaining > 0) rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [duration, running]);

  const ratio = timeLeft / duration;
  const offset = CIRC * (1 - ratio);
  const color = ringColor(ratio);
  const secs = Math.ceil(timeLeft);

  return (
    <div className="timer-wrap">
      <svg className="timer-svg" viewBox="0 0 70 70">
        <circle className="timer-bg" cx="35" cy="35" r={R} />
        <circle
          className="timer-ring"
          cx="35"
          cy="35"
          r={R}
          stroke={color}
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="timer-label" style={{ color }}>
        {secs}
      </div>
    </div>
  );
}
