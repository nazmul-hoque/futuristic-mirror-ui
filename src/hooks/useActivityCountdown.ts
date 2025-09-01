import { useState, useEffect } from 'react';
import { USER_ACTIVITY_TIMEOUT } from '../constants';

export const useActivityCountdown = (isUserActive: boolean) => {
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  useEffect(() => {
    if (!isUserActive) {
      setTimeRemaining(0);
      return;
    }

    // Start countdown when user becomes active
    setTimeRemaining(USER_ACTIVITY_TIMEOUT);
    
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1000) {
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isUserActive]);

  const formatTime = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return {
    timeRemaining,
    formattedTime: formatTime(timeRemaining),
    hasTimeRemaining: timeRemaining > 0
  };
};
