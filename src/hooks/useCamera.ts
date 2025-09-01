import { useState, useCallback } from 'react';
import { CameraMode } from '../types';
import { CAMERA_CONSTRAINTS, STORAGE_KEYS } from '../constants';

export const useCamera = () => {
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraMode, setCameraMode] = useState<CameraMode>(() => {
    // Load saved camera mode preference from localStorage
    const savedMode = localStorage.getItem(STORAGE_KEYS.CAMERA_MODE);
    return (savedMode === 'landscape' ? 'landscape' : 'portrait') as CameraMode;
  });

  const startCamera = useCallback(async (videoRef: React.RefObject<HTMLVideoElement | null>) => {
    console.log('Starting camera...', { videoRefExists: !!videoRef.current, cameraActive });
    
    // First check if the browser supports the MediaDevices API
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error('MediaDevices API not supported in this browser');
      throw new Error('Your browser does not support camera access. Please try a different browser.');
    }
    
    // If camera is already active, don't do anything
    if (cameraActive) {
      console.log('Camera is already active, no action needed');
      return;
    }
    
    try {
      console.log('Requesting camera permissions...');
      const constraints = CAMERA_CONSTRAINTS[cameraMode];
      
      // Get the camera stream
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('Camera permission granted, camera stream acquired');
      
      if (!videoRef.current) {
        console.log('Video ref is null, forcing update and trying again');
        setCameraActive(true);
        
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        }, 100);
        return;
      }
      
      // Attach stream to video element
      videoRef.current.srcObject = stream;
      
      try {
        await videoRef.current.play();
        setCameraActive(true);
        console.log('Camera started successfully');
      } catch (playError: any) {
        console.error('Error playing video:', playError);
        throw new Error(`Could not play video automatically: ${playError.message || 'Unknown error'}. Browser may be blocking autoplay.`);
      }
    } catch (error: any) {
      console.error('Camera access error:', error);
      setCameraActive(false);
      throw error;
    }
  }, [cameraActive, cameraMode]);

  const stopCamera = useCallback((videoRef: React.RefObject<HTMLVideoElement | null>) => {
    console.log('Stopping camera...');
    if (cameraActive && videoRef.current) {
      const stream = videoRef.current.srcObject as MediaStream;
      if (stream) {
        stream.getTracks().forEach(track => {
          console.log('Stopping track', track.kind);
          track.stop();
        });
      }
      videoRef.current.srcObject = null;
      setCameraActive(false);
      console.log('Camera stopped');
    } else {
      console.log('Cannot stop camera - not active or video ref is null');
    }
  }, [cameraActive]);

  const changeCameraMode = useCallback((newMode: CameraMode) => {
    setCameraMode(newMode);
    localStorage.setItem(STORAGE_KEYS.CAMERA_MODE, newMode);
  }, []);

  return {
    cameraActive,
    cameraMode,
    startCamera,
    stopCamera,
    changeCameraMode,
  };
};
