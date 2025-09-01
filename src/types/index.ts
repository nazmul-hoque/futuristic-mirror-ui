// Global types and interfaces for the Futuristic Mirror UI

export interface WidgetData {
  type: string;
  data?: any;
}

export interface OutfitAnalysis {
  dominant_color: string;
  style_type: string;
  fit: string;
  recommendations: string[];
  confidence: number;
}

export interface MoodAnalysis {
  current_mood: string;
  energy_level: string;
  recommendations: string[];
  emoji: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  task: string;
  color: string;
  isCompleted?: boolean;
}

export interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  humidity: number;
  wind: number;
  forecast: {
    day: string;
    high: number;
    low: number;
    condition: string;
  }[];
}

export interface NotificationData {
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface QuoteData {
  id: string;
  text: string;
  author: string;
  category: string;
}

export type WidgetType = 
  | 'welcome' 
  | 'calendar' 
  | 'weather' 
  | 'mood' 
  | 'clock' 
  | 'quotes' 
  | 'voice_notes' 
  | 'outfit_preview'
  | 'prayer_times'
  | 'waste_collection'
  | 'security_cameras';

export type CameraMode = 'portrait' | 'landscape';

export type SocketConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'fallback';
