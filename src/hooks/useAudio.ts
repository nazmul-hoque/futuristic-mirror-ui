import { useState, useEffect, useCallback, useRef } from 'react';
import { MUSIC_TRACKS, DEMO_TONE_FREQUENCIES } from '../constants';

export const useAudio = () => {
  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(false);
  const [currentTrack, setCurrentTrack] = useState<string>('calm');
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [showAudioDialog, setShowAudioDialog] = useState<boolean>(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const checkAudioAvailability = useCallback(async () => {
    try {
      const response = await fetch(MUSIC_TRACKS.calm, { method: 'HEAD' });
      if (response.ok) {
        setIsDemoMode(false);
        console.log('Audio files are available');
      } else {
        setIsDemoMode(true);
        console.log('Audio files not found, using Web Audio API for demo sounds');
      }
    } catch (error) {
      setIsDemoMode(true);
      console.log('Audio files not accessible, using Web Audio API for demo sounds');
    }
  }, []);

  const createDemoTone = useCallback((frequency: number, waveType: OscillatorType = 'sine') => {
    try {
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        audioContextRef.current = new AudioContext();
      }

      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }

      // Stop any existing oscillator
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
      }

      // Create new oscillator and gain node
      oscillatorRef.current = audioContextRef.current.createOscillator();
      gainNodeRef.current = audioContextRef.current.createGain();

      // Configure oscillator
      oscillatorRef.current.type = waveType;
      oscillatorRef.current.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime);

      // Configure gain (volume)
      gainNodeRef.current.gain.setValueAtTime(0.05, audioContextRef.current.currentTime);

      // Connect nodes
      oscillatorRef.current.connect(gainNodeRef.current);
      gainNodeRef.current.connect(audioContextRef.current.destination);

      // Start the tone
      oscillatorRef.current.start();
      setIsPlayingMusic(true);
    } catch (error) {
      console.error('Error creating demo tone:', error);
    }
  }, []);

  const stopDemoTone = useCallback(() => {
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
        oscillatorRef.current = null;
        setIsPlayingMusic(false);
      } catch (error) {
        console.error('Error stopping demo tone:', error);
      }
    }
  }, []);

  const toggleMusic = useCallback(() => {
    if (!isPlayingMusic) {
      if (isDemoMode) {
        const frequency = DEMO_TONE_FREQUENCIES[currentTrack as keyof typeof DEMO_TONE_FREQUENCIES];
        createDemoTone(frequency, 'sine');
      } else if (audioRef.current) {
        audioRef.current.src = MUSIC_TRACKS[currentTrack as keyof typeof MUSIC_TRACKS];
        audioRef.current.play().catch((error) => {
          if (error.name === 'NotAllowedError') {
            setShowAudioDialog(true);
          } else {
            setIsPlayingMusic(false);
          }
        });
      }
    } else {
      if (isDemoMode) {
        stopDemoTone();
      } else if (audioRef.current) {
        audioRef.current.pause();
        setIsPlayingMusic(false);
      }
    }
  }, [isPlayingMusic, isDemoMode, currentTrack, createDemoTone, stopDemoTone]);

  const changeTrack = useCallback((trackKey: string) => {
    setCurrentTrack(trackKey);
    
    if (isPlayingMusic) {
      if (isDemoMode) {
        stopDemoTone();
        const frequency = DEMO_TONE_FREQUENCIES[trackKey as keyof typeof DEMO_TONE_FREQUENCIES];
        createDemoTone(frequency, 'sine');
      } else if (audioRef.current) {
        audioRef.current.src = MUSIC_TRACKS[trackKey as keyof typeof MUSIC_TRACKS];
        audioRef.current.play().catch((error) => {
          if (error.name === 'NotAllowedError') {
            setShowAudioDialog(true);
          } else {
            setIsPlayingMusic(false);
          }
        });
      }
    }
  }, [isPlayingMusic, isDemoMode, createDemoTone, stopDemoTone]);

  const enableAudio = useCallback(() => {
    setShowAudioDialog(false);
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        setIsPlayingMusic(true);
      }).catch(console.error);
    }
  }, []);

  useEffect(() => {
    checkAudioAvailability();
  }, [checkAudioAvailability]);

  return {
    isPlayingMusic,
    currentTrack,
    isDemoMode,
    showAudioDialog,
    audioRef,
    gainNodeRef,
    audioContextRef,
    toggleMusic,
    changeTrack,
    enableAudio,
    setShowAudioDialog,
    setIsPlayingMusic,
    stopDemoTone,
  };
};
