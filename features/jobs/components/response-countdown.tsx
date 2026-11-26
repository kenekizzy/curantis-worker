'use client';

import { useState, useEffect } from 'react';
import { differenceInSeconds, addHours } from 'date-fns';
import { IconClock } from '@/components/shared/icons';

export function ResponseCountdown({ createdAt }: { createdAt: string }) {
  const deadline = addHours(new Date(createdAt), 2);
  const [secondsLeft, setSecondsLeft] = useState(() => differenceInSeconds(deadline, new Date()));

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft(differenceInSeconds(deadline, new Date()));
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  if (secondsLeft <= 0) return <span className="text-xs font-medium text-red-600">Expired</span>;

  const minutes = Math.floor(secondsLeft / 60);
  const isUrgent = minutes < 15;

  return (
    <span className={`flex items-center gap-1 text-xs font-medium ${isUrgent ? 'text-red-600' : 'text-[--color-pending]'}`}>
      <IconClock className="h-3.5 w-3.5" /> {minutes}min to respond
    </span>
  );
}
