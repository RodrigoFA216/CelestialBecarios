"use client";

import { useEffect, useMemo, useState } from "react";

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = String(Math.floor(safe / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((safe % 3600) / 60)).padStart(2, "0");
  const seconds = String(safe % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export default function WorkdayCounter({ checkInAt }) {
  const start = useMemo(() => new Date(checkInAt).getTime(), [checkInAt]);
  const [seconds, setSeconds] = useState(() => Math.floor((Date.now() - start) / 1000));

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(Math.floor((Date.now() - start) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [start]);

  return (
    <div className="workdayCounter">
      <span className="eyebrow">Conteo del Dia</span>
      <strong>{formatClock(seconds)}</strong>
    </div>
  );
}
