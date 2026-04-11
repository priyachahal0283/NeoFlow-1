import { useState, useEffect } from 'react';

export function useCountUp(end, duration = 1200, startOnMount = true) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!startOnMount) return;
    setStarted(true);
  }, [startOnMount]);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - (1 - progress) ** 2;
      setCount(Math.round(easeOut * end));
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }, [end, duration, started]);

  return count;
}
