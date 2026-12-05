import { useEffect, useState } from 'react';

/**
 * The current time, re-rendering every `intervalMs`. Pass `offsetMs` (server time minus local
 * time, from the snapshot) so countdowns follow the server clock, including the dev clock.
 */
export function useNow(intervalMs = 1000, offsetMs = 0): number {
  const [now, setNow] = useState(() => Date.now() + offsetMs);
  useEffect(() => {
    setNow(Date.now() + offsetMs);
    const id = setInterval(() => setNow(Date.now() + offsetMs), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, offsetMs]);
  return now;
}
