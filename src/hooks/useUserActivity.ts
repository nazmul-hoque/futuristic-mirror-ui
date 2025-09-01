import { useState, useEffect, useRef, useCallback } from 'react';
import { USER_ACTIVITY_TIMEOUT } from '../constants';

export const useUserActivity = () => {
  const [isUserActive, setIsUserActive] = useState<boolean>(false); // Start with auto-cycling active
  const userActivityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const significantMovementThreshold = 50; // pixels

  const handleSignificantActivity = useCallback(() => {
    if (!isUserActive) {
      console.log('Significant user activity detected - pausing auto-cycling');
      setIsUserActive(true);
    } else {
      console.log('User activity detected - extending pause timeout');
    }
    
    // Clear any existing timeout
    if (userActivityTimeoutRef.current) {
      clearTimeout(userActivityTimeoutRef.current);
    }
    
    // Set a new timeout to mark user as inactive
    userActivityTimeoutRef.current = setTimeout(() => {
      console.log('User inactive for 5 minutes - resuming auto-cycling');
      setIsUserActive(false);
    }, USER_ACTIVITY_TIMEOUT);
  }, [isUserActive]);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    const currentPosition = { x: event.clientX, y: event.clientY };
    const lastPosition = lastMousePositionRef.current;
    
    // Calculate distance moved
    const distance = Math.sqrt(
      Math.pow(currentPosition.x - lastPosition.x, 2) + 
      Math.pow(currentPosition.y - lastPosition.y, 2)
    );
    
    // Only trigger activity if movement is significant
    if (distance > significantMovementThreshold) {
      lastMousePositionRef.current = currentPosition;
      handleSignificantActivity();
    }
  }, [handleSignificantActivity]);

  useEffect(() => {
    // Add event listeners for user activity
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleSignificantActivity);
    window.addEventListener('touchstart', handleSignificantActivity);
    window.addEventListener('touchmove', handleSignificantActivity);
    window.addEventListener('keydown', handleSignificantActivity);
    
    // Start with auto-cycling active (don't call handleSignificantActivity initially)
    console.log('User activity hook initialized - auto-cycling is active');
    
    return () => {
      // Clean up listeners
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleSignificantActivity);
      window.removeEventListener('touchstart', handleSignificantActivity);
      window.removeEventListener('touchmove', handleSignificantActivity);
      window.removeEventListener('keydown', handleSignificantActivity);
      
      // Clear timeout
      if (userActivityTimeoutRef.current) {
        clearTimeout(userActivityTimeoutRef.current);
      }
    };
  }, [handleMouseMove, handleSignificantActivity]);

  return { isUserActive };
};
