import { WidgetType } from '../types';

// Widget configuration
export const WIDGETS: WidgetType[] = [
  'welcome', 
  'calendar', 
  'weather', 
  'mood', 
  'clock', 
  'quotes', 
  'voice_notes', 
  'outfit_preview'
];

// Camera configuration
export const CAMERA_CONSTRAINTS = {
  portrait: {
    video: { 
      width: { ideal: 720 },   // Portrait mode: 9:16 aspect ratio
      height: { ideal: 1280 },  // Better for full-body outfit analysis
      facingMode: 'user'
    } 
  },
  landscape: {
    video: { 
      width: { ideal: 1280 },  // Landscape mode: 16:9 aspect ratio  
      height: { ideal: 720 },   // Traditional video format
      facingMode: 'user'
    } 
  }
};

// Audio configuration
export const MUSIC_TRACKS = {
  calm: '/audio/calm.mp3',
  happy: '/audio/happy.mp3',
  sad: '/audio/sad.mp3',
  angry: '/audio/angry.mp3',
  relaxed: '/audio/relaxed.mp3',
};

export const DEMO_TONE_FREQUENCIES = {
  calm: 220, // A3 - calming low frequency
  happy: 440, // A4 - bright and cheerful
  sad: 185, // F#3 - lower, melancholic
  angry: 294, // D4 - energetic
  relaxed: 174, // F3 - very low and soothing
};

// UI configuration
export const AUTO_CYCLE_INTERVAL = 8000; // 8 seconds
export const USER_ACTIVITY_TIMEOUT = 300000; // 5 minutes (more appropriate for a mirror interface)
export const ANALYSIS_INTERVAL = 10000; // 10 seconds
export const NOTIFICATION_DURATION = 5000; // 5 seconds

// LocalStorage keys
export const STORAGE_KEYS = {
  SCHEDULE: 'mindspace_schedule',
  CAMERA_MODE: 'futuristic_mirror_camera_mode',
} as const;
