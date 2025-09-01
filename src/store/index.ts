import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { OutfitAnalysis, MoodAnalysis } from '../types';

interface AppState {
  // UI State
  currentWidget: string;
  isUserActive: boolean;
  showAudioDialog: boolean;
  notifications: Array<{
    id: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    timestamp: number;
  }>;
  
  // Data State
  outfitAnalysis: OutfitAnalysis;
  moodAnalysis: MoodAnalysis;
  weatherData: any;
  scheduleData: any;
  
  // Actions
  setCurrentWidget: (widget: string) => void;
  setUserActive: (active: boolean) => void;
  setShowAudioDialog: (show: boolean) => void;
  addNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  removeNotification: (id: string) => void;
  setOutfitAnalysis: (analysis: OutfitAnalysis) => void;
  setMoodAnalysis: (analysis: MoodAnalysis) => void;
  setWeatherData: (data: any) => void;
  setScheduleData: (data: any) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial State
      currentWidget: 'welcome',
      isUserActive: true,
      showAudioDialog: false,
      notifications: [],
      outfitAnalysis: {
        dominant_color: 'Unknown',
        style_type: 'Casual',
        fit: 'Analyzing...',
        recommendations: ['Loading recommendations...'],
        confidence: 0
      },
      moodAnalysis: {
        current_mood: 'Neutral',
        energy_level: 'Moderate',
        recommendations: ['Taking a moment to breathe'],
        emoji: '😊'
      },
      weatherData: null,
      scheduleData: null,
      
      // Actions
      setCurrentWidget: (widget) => set({ currentWidget: widget }),
      setUserActive: (active) => set({ isUserActive: active }),
      setShowAudioDialog: (show) => set({ showAudioDialog: show }),
      
      addNotification: (message, type) => {
        const notification = {
          id: Date.now().toString(),
          message,
          type,
          timestamp: Date.now()
        };
        set((state) => ({
          notifications: [...state.notifications, notification]
        }));
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
          get().removeNotification(notification.id);
        }, 5000);
      },
      
      removeNotification: (id) => {
        set((state) => ({
          notifications: state.notifications.filter(n => n.id !== id)
        }));
      },
      
      setOutfitAnalysis: (analysis) => set({ outfitAnalysis: analysis }),
      setMoodAnalysis: (analysis) => set({ moodAnalysis: analysis }),
      setWeatherData: (data) => set({ weatherData: data }),
      setScheduleData: (data) => set({ scheduleData: data })
    }),
    {
      name: 'mirror-ui-storage',
      partialize: (state) => ({
        currentWidget: state.currentWidget,
        outfitAnalysis: state.outfitAnalysis,
        moodAnalysis: state.moodAnalysis
      })
    }
  )
);

