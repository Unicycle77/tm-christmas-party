import { onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { db } from "./firebase";

/** How far this browser's clock is behind the database's, so every screen shows the same clock. */
export function useServerOffset(): number {
  const [offset, setOffset] = useState(0);
  useEffect(() => onValue(ref(db(), ".info/serverTimeOffset"), (s) => setOffset((s.val() as number | null) ?? 0)), []);
  return offset;
}

/** Server time now, ticking every tenth of a second while `running`. */
export function useServerNow(running: boolean): number {
  const offset = useServerOffset();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(timer);
  }, [running]);
  return now + offset;
}

