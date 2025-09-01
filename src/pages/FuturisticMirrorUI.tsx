import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Button } from '../components/ui/button';
import { 
  Home, 
  Calendar, 
  Cloud, 
  Heart, 
  Clock, 
  Quote, 
  Mic, 
  Camera,
  ChevronDown,
  Settings,
  Route,
  Moon,
  Trash2,
  Shield
} from 'lucide-react';
import socketService from '../services/socket';
import AudioEnableDialog from '../components/AudioEnableDialog';
import ConnectionStatus from '../components/ConnectionStatus';
import Notification from '../components/Notification';
import { 
  WelcomeWidget,
  CalendarWidget,
  WeatherWidget,
  MoodWidget,
  ClockWidget,
  QuotesWidget,
  VoiceNotesWidget,
  OutfitPreviewWidget,
  TransportationWidget,
  PrayerTimesWidget,
  WasteCollectionWidget,
  SecurityCameraWidget // Added import
} from '../widgets';
import { useSchedule } from '../hooks/useSchedule';
import { useCamera, useUserActivity, useAudio } from '../hooks';
import { useActivityCountdown } from '../hooks/useActivityCountdown';
import { useGeolocation } from '../hooks/useGeolocation';
import { setupSocketConnection, cleanupSocketConnection, requestWeatherData } from '../utils/socket';
import { OutfitAnalysis as OutfitAnalysisType, MoodAnalysis as MoodAnalysisType } from '../types';
import { MUSIC_TRACKS } from '../constants';

interface WidgetData {
  type: string;
  data?: any;
}

const FuturisticMirrorUI: React.FC = () => {
  const [widget, setWidget] = useState<string>('welcome');
  
  // Camera state using useCamera hook
  const {
    cameraActive,
    startCamera: startCameraHook,
    stopCamera: stopCameraHook,
  } = useCamera();

  // User activity tracking using useUserActivity hook
  const { isUserActive } = useUserActivity();
  
  // Activity countdown for showing remaining time until auto-cycling resumes
  const { formattedTime, hasTimeRemaining } = useActivityCountdown(isUserActive);

  // Geolocation for weather data
  const { latitude, longitude, city, loading: locationLoading, error: locationError } = useGeolocation();

  // Audio management using useAudio hook
  const {
    isPlayingMusic,
    currentTrack,
    isDemoMode,
    showAudioDialog,
    audioRef,
    gainNodeRef,
    audioContextRef,
    toggleMusic,
    changeTrack: changeTrackHook,
    enableAudio,
    setShowAudioDialog,
    setIsPlayingMusic,
    stopDemoTone,
  } = useAudio();
  
  const [currentTime, setCurrentTime] = useState<string>('');
  const [outfitAnalysis, setOutfitAnalysis] = useState<OutfitAnalysisType>({
    dominant_color: 'Unknown',
    style_type: 'Casual',
    fit: 'Analyzing...',
    recommendations: ['Loading recommendations...'],
    confidence: 0
  });
  
  const [moodAnalysis, setMoodAnalysis] = useState<MoodAnalysisType>({
    current_mood: 'Neutral',
    energy_level: 'Moderate',
    recommendations: ['Taking a moment to breathe'],
    emoji: '😊'
  });
  
  // Schedule state using useSchedule hook
  const {
    schedule,
    editingScheduleItem,
    showScheduleForm,
    setShowScheduleForm,
    addScheduleItem,
    updateScheduleItem,
    deleteScheduleItem,
    toggleScheduleItemCompletion,
    startEditingScheduleItem,
    cancelEditingScheduleItem,
  } = useSchedule();
  
  const [analysisInProgress, setAnalysisInProgress] = useState<boolean>(false);
  const [socketConnectionStatus, setSocketConnectionStatus] = useState<string>('connecting');
  const [notification, setNotification] = useState<{message: string; type: 'info' | 'success' | 'warning' | 'error'} | null>(null);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // State for weather data
  const [weatherData, setWeatherData] = useState({
    location: locationLoading ? 'Loading location...' : 'Your Location',
    temperature: 24,
    condition: 'Partly Cloudy',
    humidity: 60,
    wind: 15,
    forecast: [
      { day: 'Today', high: 24, low: 16, condition: 'Sunny' },
      { day: 'Tomorrow', high: 22, low: 15, condition: 'Partly Cloudy' },
      { day: 'Wednesday', high: 20, low: 14, condition: 'Cloudy' },
      { day: 'Thursday', high: 21, low: 15, condition: 'Light Rain' },
      { day: 'Friday', high: 23, low: 16, condition: 'Sunny' }
    ]
  });

  // Add weather data fetching with location
  useEffect(() => {
    if (widget === 'weather') {
      // Create location data object
      const locationData: { latitude?: number; longitude?: number; city?: string } = {};
      
      if (latitude && longitude) {
        locationData.latitude = latitude;
        locationData.longitude = longitude;
      } else if (city) {
        locationData.city = city;
      }
      
      // Use utility function to request weather data with location
      requestWeatherData(
        // onSuccess
        (data) => {
          setWeatherData(data);
          setNotification({
            message: `Weather updated for ${data.location}`,
            type: 'success'
          });
        },
        // onError
        (error) => {
          console.error('Error fetching weather data:', error);
          setNotification({
            message: 'Failed to fetch weather data - using default',
            type: 'warning'
          });
          // Keep using default data but update location if available
          if (city) {
            setWeatherData(prev => ({ ...prev, location: city }));
          } else if (latitude && longitude) {
            setWeatherData(prev => ({ 
              ...prev, 
              location: `Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})` 
            }));
          }
        },
        locationData
      );
    }
  }, [widget, latitude, longitude, city]);

  // Update weather location when geolocation changes (for other widgets too)
  useEffect(() => {
    if (locationError) {
      setNotification({
        message: `Location access: ${locationError}`,
        type: 'info'
      });
      return;
    }

    if (!locationLoading && (city || (latitude && longitude))) {
      const newLocation = city || (latitude && longitude ? 
        `Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})` : 
        'Your Location'
      );
      
      setWeatherData(prev => ({ ...prev, location: newLocation }));
      
      if (city) {
        setNotification({
          message: `Location detected: ${city}`,
          type: 'info'
        });
      }
    }
  }, [latitude, longitude, city, locationLoading, locationError]);

  // Socket connection setup - run only once on mount
  useEffect(() => {
    // Setup socket connection using utility function
    const socket = setupSocketConnection(
      // onWidgetChange
      (widgetType) => {
        console.log('Received widget update from server:', widgetType);
        setWidget(widgetType);
      },
      // onWeatherUpdate
      (data) => {
        console.log('Received weather update:', data);
        setWeatherData(data);
        setNotification({
          message: 'Weather data updated',
          type: 'info'
        });
      },
      // onNotification
      (notification) => {
        setNotification(notification);
      },
      // onConnectionStatusChange
      (status) => {
        setSocketConnectionStatus(status);
        if (status === 'connected') {
          setNotification({
            message: 'Connected to server successfully',
            type: 'success'
          });
        } else if (status === 'fallback') {
          setNotification({
            message: 'Running in offline mode - some features may be limited',
            type: 'warning'
          });
        } else if (status === 'disconnected') {
          setNotification({
            message: 'Failed to connect to server',
            type: 'error'
          });
        }
      }
    );

    // Update clock every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);

    return () => {
      cleanupSocketConnection();
      clearInterval(timeInterval);
    };
  }, []); // Remove widget dependency - this should run only once

  const startCamera = async () => {
    try {
      await startCameraHook(videoRef);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const stopCamera = () => {
    stopCameraHook(videoRef);
  };

  // Function to capture a frame from the video element
  const captureVideoFrame = useCallback((): string | null => {
    if (!videoRef.current) return null;
    
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    
    // Draw the video frame to the canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert the canvas to a data URL
    try {
      return canvas.toDataURL('image/jpeg', 0.8);
    } catch (e) {
      console.error('Error capturing frame:', e);
      return null;
    }
  }, [videoRef]);

  // Add a useEffect to log when the video ref changes
  useEffect(() => {
    console.log('Video ref updated:', { exists: !!videoRef.current });
  }, [videoRef.current]);

  // Enhanced audio initialization
  useEffect(() => {
    // Setup audio context for mobile browsers
    const setupAudioContext = () => {
      // Create a temporary AudioContext to help with mobile browser audio unlocking
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const audioCtx = new AudioContext();
          // Resume the audio context on user interaction
          const resumeAudioContext = () => {
            if (audioCtx.state === 'suspended') {
              audioCtx.resume().then(() => {
                console.log('AudioContext resumed successfully');
              }).catch(err => {
                console.error('Failed to resume AudioContext:', err);
              });
            }
            
            // Remove the event listeners once we've resumed
            ['touchstart', 'touchend', 'mousedown', 'keydown'].forEach(event => {
              document.removeEventListener(event, resumeAudioContext);
            });
          };
          
          // Add listeners for user interactions
          ['touchstart', 'touchend', 'mousedown', 'keydown'].forEach(event => {
            document.addEventListener(event, resumeAudioContext);
          });
        }
      } catch (e) {
        console.error('Error setting up AudioContext:', e);
      }
    };
    
    setupAudioContext();
    
    // Pre-load audio files to improve playback start time (only in non-demo mode)
    const preloadAudio = () => {
      if (!isDemoMode) {
        Object.values(MUSIC_TRACKS).forEach(url => {
          if (url) { // Only try to load if URL exists
            const audio = new Audio();
            audio.preload = 'metadata';
            audio.src = url;
          }
        });
      }
    };
    
    preloadAudio();
    
    return () => {
      // Clean up event listeners
      ['touchstart', 'touchend', 'mousedown', 'keydown'].forEach(event => {
        document.removeEventListener(event, () => {});
      });
    };
  }, []);

  // Enhanced function to analyze outfit and mood from camera feed
  const analyzeFromCamera = useCallback(() => {
    if (!cameraActive || !videoRef.current || analysisInProgress) return;
    
    console.log('Starting outfit and mood analysis');
    setAnalysisInProgress(true);
    
    // Capture the current frame
    const frameData = captureVideoFrame();
    
    if (!frameData) {
      console.error('Failed to capture video frame');
      setAnalysisInProgress(false);
      return;
    }
    
    console.log('Frame captured successfully');
    
    // In a real application, this is where you would send the frame to an API
    // For demo purposes, we'll simulate analysis with enhanced contextual data
    
    // Simulate API analysis with a timeout
    setTimeout(() => {
      // Generate more contextual outfit analysis based on time of day and current widget
      const timeOfDay = new Date().getHours();
      let dominantColorPool: string[] = [];
      let stylePool: string[] = [];
      let recommendationPool: string[][] = [];
      
      // Morning hours
      if (timeOfDay >= 5 && timeOfDay < 12) {
        dominantColorPool = ['Light Blue', 'Beige', 'White', 'Light Gray', 'Pastel Yellow'];
        stylePool = ['Casual', 'Business Casual', 'Smart Casual', 'Athletic'];
        recommendationPool = [
          ['Consider a light jacket for the morning chill', 'A colorful accessory would brighten your look', 'Perfect for a productive morning'],
          ['Ideal for morning meetings', 'Try adding a watch to complete this look', 'Great foundation for a busy day']
        ];
      } 
      // Afternoon hours
      else if (timeOfDay >= 12 && timeOfDay < 18) {
        dominantColorPool = ['Navy Blue', 'Forest Green', 'Burgundy', 'Charcoal', 'Royal Blue'];
        stylePool = ['Business Casual', 'Smart Casual', 'Formal', 'Professional'];
        recommendationPool = [
          ['Perfect for afternoon meetings', 'Consider rolling up sleeves for a more casual afternoon look', 'Add a simple necklace or tie to elevate this'],
          ['Great balance of comfort and professionalism', 'This versatile look transitions well to evening', 'Try contrasting accessories']
        ];
      } 
      // Evening hours
      else {
        dominantColorPool = ['Black', 'Dark Blue', 'Emerald', 'Burgundy', 'Deep Purple'];
        stylePool = ['Elegant', 'Smart Casual', 'Evening Casual', 'Relaxed Formal'];
        recommendationPool = [
          ['This look transitions well to dinner plans', 'Consider adding statement jewelry', 'A light scarf would add sophistication'],
          ['Perfect for evening gatherings', 'Try a darker shade of accessories', 'Add a fragrance to complement this look']
        ];
      }
      
      // General fit options
      const fits = ['Well-Fitted', 'Tailored', 'Comfortable', 'Relaxed', 'Elegant'];
      
      // Mood analysis based on time of day
      let moodPool: string[] = [];
      let energyPool: string[] = [];
      let emojiPool: string[] = [];
      let moodRecommendationPool: string[][] = [];
      
      // Morning
      if (timeOfDay >= 5 && timeOfDay < 12) {
        moodPool = ['Fresh', 'Motivated', 'Ready', 'Curious', 'Optimistic'];
        energyPool = ['Rising', 'Building', 'Awakening', 'Fresh'];
        emojiPool = ['🌅', '😊', '☕', '🌞', '✨'];
        moodRecommendationPool = [
          ['Set your intentions for the day', 'Enjoy a nutritious breakfast', 'Take a moment to prioritize tasks'],
          ['Morning stretches can boost your energy', 'Consider a short meditation', 'Hydrate with water or tea']
        ];
      } 
      // Afternoon
      else if (timeOfDay >= 12 && timeOfDay < 18) {
        moodPool = ['Focused', 'Productive', 'Steady', 'Engaged', 'Thoughtful'];
        energyPool = ['Sustained', 'Active', 'Balanced', 'Productive'];
        emojiPool = ['💼', '💪', '🧠', '👩‍💻', '🌤️'];
        moodRecommendationPool = [
          ['Take a short walk to maintain focus', 'Stay hydrated during your busy day', 'Consider a brief afternoon break'],
          ['Deep breathing can help maintain energy', 'A healthy snack might be beneficial now', 'Reflect on your accomplishments so far']
        ];
      } 
      // Evening
      else {
        moodPool = ['Reflective', 'Relaxed', 'Winding Down', 'Contemplative', 'Satisfied'];
        energyPool = ['Calming', 'Settling', 'Relaxed', 'Restful'];
        emojiPool = ['🌙', '🌆', '🍵', '📚', '🧘‍♀️'];
        moodRecommendationPool = [
          ["Consider a relaxing evening ritual", "Reflect on today's achievements", "Prepare for restful sleep"],
          ["Gentle stretching can ease tension", "Try journaling your thoughts", "Disconnect from screens"]
        ];
      }
      
      // Calculate a more "stable" random selection that feels less jarring between analyses
      // Using current minute as a seed to make it change gradually
      const minute = new Date().getMinutes();
      const colorIndex = minute % dominantColorPool.length;
      const styleIndex = Math.floor(minute / 10) % stylePool.length;
      const fitIndex = (minute + 3) % fits.length;
      const recommendationIndex = Math.floor(minute / 15) % recommendationPool.length;
      
      const moodIndex = (minute + 7) % moodPool.length;
      const energyIndex = Math.floor(minute / 12) % energyPool.length;
      const emojiIndex = (minute + 5) % emojiPool.length;
      const moodRecommendationIndex = Math.floor(minute / 20) % moodRecommendationPool.length;
      
      // Calculate confidence based on lighting conditions (simulated)
      const confidence = Math.min(99, 75 + Math.floor(Math.sin(minute / 10) * 10) + 10);
      
      // Update state with "analyzed" results
      setOutfitAnalysis({
        dominant_color: dominantColorPool[colorIndex],
        style_type: stylePool[styleIndex],
        fit: fits[fitIndex],
        recommendations: recommendationPool[recommendationIndex],
        confidence: confidence
      });
      
      setMoodAnalysis({
        current_mood: moodPool[moodIndex],
        energy_level: energyPool[energyIndex],
        recommendations: moodRecommendationPool[moodRecommendationIndex],
        emoji: emojiPool[emojiIndex]
      });
      
      setAnalysisInProgress(false);
      console.log('Analysis complete', {
        outfit: dominantColorPool[colorIndex],
        style: stylePool[styleIndex],
        mood: moodPool[moodIndex]
      });
      
      // In a real implementation, you'd send the frameData to a server for analysis
      // socketService.emit('analyze_frame', { frame: frameData });
      
    }, 1500); // 1.5 second delay to simulate processing
  }, [cameraActive, videoRef, analysisInProgress, captureVideoFrame]);
  
  // Memoized widget navigation handler
  const handleWidgetNavigation = useCallback((targetWidget: string) => {
    setWidget(targetWidget);
  }, []);
  
  const renderWidget = useCallback((): React.ReactElement => {
    switch (widget) {
      case 'welcome':
        return <WelcomeWidget onNavigate={handleWidgetNavigation} />;

      case 'calendar':
        return (
          <CalendarWidget
            schedule={schedule}
            onToggleCompletion={toggleScheduleItemCompletion}
            onStartEditing={startEditingScheduleItem}
            onDelete={deleteScheduleItem}
            onShowForm={() => setShowScheduleForm(true)}
            showScheduleForm={showScheduleForm}
            editingItem={editingScheduleItem}
            onSubmitSchedule={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const newItem = {
                time: formData.get('time') as string,
                task: formData.get('task') as string,
                color: formData.get('color') as string,
              };
              
              if (editingScheduleItem) {
                updateScheduleItem({
                  ...newItem,
                  id: editingScheduleItem.id,
                  isCompleted: editingScheduleItem.isCompleted
                });
              } else {
                addScheduleItem(newItem);
              }
            }}
            onCancelEdit={() => {
              cancelEditingScheduleItem();
            }}
          />
        );

      case 'weather':
        return (
          <WeatherWidget
            weatherData={weatherData}
            onWeatherUpdate={setWeatherData}
            onNotification={setNotification}
            userLocation={{
              latitude: latitude || undefined,
              longitude: longitude || undefined,
              city: city || undefined
            }}
          />
        );

      case 'mood':
        return (
          <MoodWidget
            moodAnalysis={moodAnalysis}
            isPlayingMusic={isPlayingMusic}
            currentTrack={currentTrack}
            isDemoMode={isDemoMode}
            cameraActive={cameraActive}
            audioRef={audioRef}
            gainNodeRef={gainNodeRef}
            audioContextRef={audioContextRef}
            onToggleMusic={toggleMusic}
            onTrackSelect={changeTrackHook}
            onStartCamera={startCamera}
          />
        );

      case 'clock':
        return <ClockWidget currentTime={currentTime || new Date().toLocaleTimeString()} />;

      case 'quotes':
        return <QuotesWidget />;

      case 'voice_notes':
        return <VoiceNotesWidget />;

      case 'transportation':
        return <TransportationWidget currentTime={currentTime || new Date().toLocaleTimeString()} />;

      case 'outfit_preview':
        return (
          <OutfitPreviewWidget
            cameraActive={cameraActive}
            videoRef={videoRef}
            outfitAnalysis={outfitAnalysis}
            analysisInProgress={analysisInProgress}
            onStartCamera={startCamera}
            onStopCamera={stopCamera}
            onAnalyze={analyzeFromCamera}
          />
        );

      case 'prayer_times':
        return <PrayerTimesWidget />;

      case 'waste_collection':
        return (
          <WasteCollectionWidget 
            currentTime={currentTime || new Date().toLocaleTimeString()}
            userLocation={{
              latitude: latitude || undefined,
              longitude: longitude || undefined,
              city: city || undefined
            }}
          />
        );

      case 'security_cameras':
        return <SecurityCameraWidget />;

      default:
        return <WelcomeWidget onNavigate={handleWidgetNavigation} />;
    }
  }, [
    widget, 
    handleWidgetNavigation,
    schedule,
    toggleScheduleItemCompletion,
    startEditingScheduleItem,
    deleteScheduleItem,
    showScheduleForm,
    editingScheduleItem,
    updateScheduleItem,
    addScheduleItem,
    cancelEditingScheduleItem,
    weatherData,
    setWeatherData,
    setNotification,
    moodAnalysis,
    isPlayingMusic,
    currentTrack,
    isDemoMode,
    cameraActive,
    audioRef,
    gainNodeRef,
    audioContextRef,
    toggleMusic,
    changeTrackHook,
    startCamera,
    currentTime,
    videoRef,
    outfitAnalysis,
    analysisInProgress,
    stopCamera,
    analyzeFromCamera
  ]);

  // Trigger analysis when camera becomes active and set up periodic analysis
  useEffect(() => {
    if (cameraActive && widget === 'outfit_preview') {
      // Initial analysis when camera is first activated
      analyzeFromCamera();
      
      // Set up periodic analysis every 10 seconds
      const analysisInterval = setInterval(() => {
        if (cameraActive && !analysisInProgress) {
          analyzeFromCamera();
        }
      }, 10000); // 10 seconds
      
      return () => clearInterval(analysisInterval);
    }
  }, [cameraActive, widget, analyzeFromCamera, analysisInProgress]);

  // Stop music when widget changes (but don't close AudioContext)
  useEffect(() => {
    return () => {
      if (audioRef.current && isPlayingMusic) {
        audioRef.current.pause();
        setIsPlayingMusic(false);
      }
      // Stop demo tone but don't close AudioContext yet
      stopDemoTone();
    };
  }, [widget, audioRef, isPlayingMusic, setIsPlayingMusic, stopDemoTone]);

  // Clean up AudioContext only on component unmount
  useEffect(() => {
    return () => {
      // Clean up Web Audio API resources on component unmount
      stopDemoTone();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(console.error);
      }
    };
  }, [stopDemoTone, audioContextRef]); // Added dependencies but this should only run on unmount

  // Memoized widget list to prevent recreation on every render
  const widgetList = useMemo(() => [
    'welcome', 'calendar', 'weather', 'mood', 'clock', 'quotes', 'voice_notes', 'transportation', 'outfit_preview', 'prayer_times', 'waste_collection', 'security_cameras'
  ], []);

  // Widget icon mapping
  const widgetIcons = useMemo(() => ({
    welcome: Home,
    calendar: Calendar,
    weather: Cloud,
    mood: Heart,
    clock: Clock,
    quotes: Quote,
    voice_notes: Mic,
    transportation: Route,
    outfit_preview: Camera,
    prayer_times: Moon,
    waste_collection: Trash2, // Added icon for waste collection
    security_cameras: Shield // Added icon for security cameras
  }), []);

  // Widget display names
  const widgetNames = useMemo(() => ({
    welcome: 'Welcome',
    calendar: 'Calendar',
    weather: 'Weather',
    mood: 'Mood',
    clock: 'Clock',
    quotes: 'Quotes',
    voice_notes: 'Voice Notes',
    transportation: 'Transport',
    outfit_preview: 'Outfit',
    prayer_times: 'Prayer Times',
    waste_collection: 'Waste Collection', // Added display name
    security_cameras: 'Security Cameras' // Added display name
  }), []);

  // Add a separate useEffect for the widget cycling that depends on user activity
  useEffect(() => {
    // Only set up widget cycling when user is not active
    let widgetCycleInterval: NodeJS.Timeout | null = null;
    
    if (!isUserActive) {
      console.log('Auto-cycling widgets enabled - user is inactive');
      
      widgetCycleInterval = setInterval(() => {
        // Use functional state update to get the current widget value
        setWidget(currentWidget => {
          const currentIndex = widgetList.indexOf(currentWidget);
          const nextIndex = (currentIndex + 1) % widgetList.length;
          const nextWidget = widgetList[nextIndex];
          
          console.log(`Cycling to next widget: ${nextWidget} (local cycling)`);
          
          // If connected, also notify the server about the change
          if (socketConnectionStatus === 'connected' && socketService.isSocketConnected()) {
            console.log('Sending widget change request to server');
            socketService.getSocket()?.emit('change_widget', { type: nextWidget });
          }
          
          return nextWidget;
        });
      }, 8000);
    } else {
      console.log('Auto-cycling widgets paused - user is active');
    }
    
    return () => {
      if (widgetCycleInterval) {
        console.log('Clearing auto-cycling interval');
        clearInterval(widgetCycleInterval);
        widgetCycleInterval = null;
      }
    };
  }, [isUserActive, socketConnectionStatus, widgetList]); // Added widgetList dependency

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {renderWidget()}
        
        {/* Notification component */}
        {notification && (
          <Notification
            message={notification.message}
            type={notification.type}
            duration={5000}
            onClose={() => setNotification(null)}
          />
        )}
        
        <div className="mt-8 text-center">
          {/* Compact Navigation Hub */}
          <div className="relative mb-8">
            <div className="relative bg-gradient-to-r from-white/5 to-white/2 backdrop-blur-xl rounded-2xl border border-white/10 shadow-xl p-6 mx-4">
              {/* Widget icons in compact layout */}
              <div className="flex justify-center items-center">
                <div className="flex gap-4 flex-wrap justify-center">
                  {widgetList.map((w, index) => {
                    const IconComponent = widgetIcons[w as keyof typeof widgetIcons];
                    const widgetName = widgetNames[w as keyof typeof widgetNames];
                    const isActive = widget === w;
                    
                    return (
                      <button
                        key={w}
                        onClick={() => setWidget(w)}
                        className={`p-3 rounded-xl transition-all duration-300 transform hover:scale-105 backdrop-blur-sm border ${
                          isActive 
                            ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/30 border-blue-400/60 scale-105' 
                            : 'bg-white/5 text-gray-300 hover:bg-white/15 hover:text-white border-white/20 hover:border-white/40'
                        }`}
                        title={widgetName}
                      >
                        <IconComponent size={24} />
                        {isActive && (
                          <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Compact Status and Settings Row */}
          <div className="flex justify-center items-center gap-6 mb-6">
            {/* Connection Status */}
            <div className="flex items-center gap-2">
              <ConnectionStatus 
                status={socketConnectionStatus as 'connected' | 'connecting' | 'disconnected' | 'fallback'} 
                className="text-xs" 
              />
            </div>

            {/* Auto-cycling Status */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isUserActive ? 'bg-yellow-400' : 'bg-green-400'} animate-pulse`}></div>
              <span className="text-xs text-gray-400">
                {isUserActive ? (
                  hasTimeRemaining ? `Paused (${formattedTime})` : 'Cycling Paused'
                ) : 'Auto-cycling'}
              </span>
            </div>

            {/* Compact Settings Button */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 text-sm ${
                showSettings
                  ? 'bg-purple-500 text-white'
                  : 'bg-white/5 text-gray-300 hover:bg-white/15 hover:text-white'
              }`}
            >
              <Settings size={16} className={`transition-transform duration-300 ${showSettings ? 'rotate-180' : ''}`} />
              Settings
            </button>
          </div>

          {/* Settings Panel */}
          {showSettings && (
            <div className="mt-6 bg-gradient-to-br from-gray-900/40 to-purple-900/20 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl p-6 animate-slide-up">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Settings size={24} className="text-purple-400" />
                Mirror Settings
              </h3>
              
              <div className="space-y-4">
                {/* Camera Test Tool Section */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h4 className="text-md font-medium text-white mb-2 flex items-center gap-2">
                    <Camera size={18} className="text-green-400" />
                    Camera Tools
                  </h4>
                  <p className="text-gray-300 text-sm mb-3">
                    Test and configure camera functionality for outfit analysis and mood detection.
                  </p>
                  <Button 
                    onClick={() => {
                      window.location.href = '/camera-test';
                    }}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-medium px-4 py-2 rounded-lg shadow-lg shadow-green-500/20 transition-all duration-300 transform hover:scale-105 flex items-center gap-2"
                  >
                    <Camera size={16} />
                    Launch Camera Test Tool
                  </Button>
                </div>

                {/* Future Settings Sections */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h4 className="text-md font-medium text-white mb-2 flex items-center gap-2">
                    <Cloud size={18} className="text-blue-400" />
                    Connection Settings
                  </h4>
                  <p className="text-gray-300 text-sm mb-2">
                    Socket connection status: <span className={`font-medium ${
                      socketConnectionStatus === 'connected' ? 'text-green-400' : 
                      socketConnectionStatus === 'fallback' ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {socketConnectionStatus}
                    </span>
                  </p>
                </div>

                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h4 className="text-md font-medium text-white mb-2 flex items-center gap-2">
                    <Heart size={18} className="text-pink-400" />
                    Preferences
                  </h4>
                  <p className="text-gray-300 text-sm">
                    Auto-cycling: <span className={`font-medium ${isUserActive ? 'text-yellow-400' : 'text-green-400'}`}>
                      {isUserActive ? (
                        hasTimeRemaining ? `Paused (resumes in ${formattedTime})` : 'Paused'
                      ) : 'Active'}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Audio Enable Dialog */}
      {showAudioDialog && (
        <AudioEnableDialog 
          onEnable={enableAudio}
          onCancel={() => setShowAudioDialog(false)}
          trackName={currentTrack}
        />
      )}
    </div>
  );
};

export default FuturisticMirrorUI;
