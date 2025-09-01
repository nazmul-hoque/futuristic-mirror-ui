import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { 
  Clock,
  Heart,
  Quote,
  Mic, 
  Camera, 
  Sparkles,
  Sun,
  CloudRain,
  Music,
  Play
} from 'lucide-react';
import socketService from '../services/socket';
import { 
  PrayerTimesWidget,
  TransportationWidget,
  SecurityCameraWidget,
  WasteCollectionWidget
} from '../widgets';

interface WidgetData {
  type: string;
  data?: any;
}

// Interface for outfit analysis
interface OutfitAnalysis {
  dominant_color: string;
  style_type: string;
  fit: string;
  recommendations: string[];
  confidence: number;
}

// Interface for mood analysis
interface MoodAnalysis {
  current_mood: string;
  energy_level: string;
  recommendations: string[];
  emoji: string;
}

const FuturisticMirrorUI: React.FC = () => {
  const [widget, setWidget] = useState<string>('welcome');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [outfitAnalysis, setOutfitAnalysis] = useState<OutfitAnalysis>({
    dominant_color: 'Unknown',
    style_type: 'Casual',
    fit: 'Analyzing...',
    recommendations: ['Loading recommendations...'],
    confidence: 0
  });
  
  const [moodAnalysis, setMoodAnalysis] = useState<MoodAnalysis>({
    current_mood: 'Neutral',
    energy_level: 'Moderate',
    recommendations: ['Taking a moment to breathe'],
    emoji: '😊'
  });
  
  const [analysisInProgress, setAnalysisInProgress] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Connect to socket
    const socket = socketService.connect();
    
    // Listen for widget updates
    if (socket) {
      socket.on('update_ui', (data: WidgetData) => {
        setWidget(data.type);
      });
    }

    // Update clock every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);

    // Demo: Cycle through widgets automatically
    const demoInterval = setInterval(() => {
      const widgets = ['welcome', 'calendar', 'weather', 'mood', 'clock', 'quotes', 'voice_notes', 'outfit_preview', 'prayer_times', 'transportation', 'security_cameras', 'waste_collection'];
      const currentIndex = widgets.indexOf(widget);
      const nextWidget = widgets[(currentIndex + 1) % widgets.length];
      if (nextWidget) {
        setWidget(nextWidget);
      }
    }, 8000);

    return () => {
      if (socket) {
        socket.off('update_ui');
      }
      socketService.disconnect();
      clearInterval(timeInterval);
      clearInterval(demoInterval);
    };
  }, [widget]);

  const startCamera = async () => {
    console.log('Starting camera...', { videoRefExists: !!videoRef.current, cameraActive });
    
    // First check if the browser supports the MediaDevices API
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error('MediaDevices API not supported in this browser');
      alert('Your browser does not support camera access. Please try a different browser.');
      return;
    }
    
    // If camera is already active, don't do anything
    if (cameraActive) {
      console.log('Camera is already active, no action needed');
      return;
    }
    
    try {
      console.log('Requesting camera permissions...');
      const constraints = { 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        } 
      };
      
      // Get the camera stream regardless of videoRef status
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('Camera permission granted, camera stream acquired');
      
      // Force the component to rerender so videoRef gets attached if it wasn't already
      if (!videoRef.current) {
        console.log('Video ref is null, forcing update and trying again');
        setCameraActive(true); // This will cause a rerender
        
        // We need to store the stream to attach it after rerender
        window.setTimeout(() => {
          if (videoRef.current) {
            console.log('Video ref is now available, attaching stream');
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(playErr => {
              console.error('Error playing video after rerender:', playErr);
            });
          } else {
            console.error('Video ref still null after rerender');
            // Clean up the stream if we can't attach it
            stream.getTracks().forEach(track => track.stop());
          }
        }, 100);
        return;
      }
      
      // If videoRef is available immediately, attach the stream
      videoRef.current.srcObject = stream;
      
      // Use the play() promise to handle autoplay restrictions
      try {
        await videoRef.current.play();
        console.log('Camera is now active');
        setCameraActive(true);
      } catch (playError: any) {
        console.error('Error playing video:', playError);
        alert(`Could not play video automatically: ${playError.message || 'Unknown error'}. Browser may be blocking autoplay.`);
        // Clean up the stream if we can't play
        stream.getTracks().forEach(track => track.stop());
      }
    } catch (error: any) {
      console.error('Camera access error:', error);
      alert(`Camera access error: ${error.message || 'Unknown error'}. Please check your browser permissions.`);
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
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
          ['Consider a relaxing evening ritual', 'Reflect on today\'s achievements', 'Prepare for restful sleep'],
          ['Gentle stretching can ease tension', 'Try journaling your thoughts', 'Disconnect from screens']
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
        dominant_color: dominantColorPool[colorIndex] || 'Unknown',
        style_type: stylePool[styleIndex] || 'Casual',
        fit: fits[fitIndex] || 'Unknown',
        recommendations: recommendationPool[recommendationIndex] || ['No recommendations available'],
        confidence: confidence
      });
      
      setMoodAnalysis({
        current_mood: moodPool[moodIndex] || 'Neutral',
        energy_level: energyPool[energyIndex] || 'Moderate',
        recommendations: moodRecommendationPool[moodRecommendationIndex] || ['Take a moment to breathe'],
        emoji: emojiPool[emojiIndex] || '😊'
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
  
  const renderWidget = (): React.ReactElement => {
    switch (widget) {
      case 'welcome':
        return (
          <Card className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border-blue-500/30 backdrop-blur-md animate-fade-in">
            <CardHeader className="text-center">
              <CardTitle className="text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
                <Sparkles className="text-yellow-400 animate-pulse" size={40} />
                Welcome to MindSpace Mirror
                <Sparkles className="text-yellow-400 animate-pulse" size={40} />
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-xl text-blue-200 mb-6">
                Your intelligent reflection companion
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                {[
                  { icon: Camera, label: 'Calendar', onClick: () => setWidget('calendar') },
                  { icon: Sun, label: 'Weather', onClick: () => setWidget('weather') },
                  { icon: Camera, label: 'Mood', onClick: () => setWidget('mood') },
                  { icon: Camera, label: 'Outfit', onClick: () => setWidget('outfit_preview') },
                  { icon: Camera, label: 'Clock', onClick: () => setWidget('clock') },
                  { icon: Camera, label: 'Quotes', onClick: () => setWidget('quotes') },
                  { icon: Mic, label: 'Voice Notes', onClick: () => setWidget('voice_notes') },
                  { icon: Sun, label: 'Prayer Times', onClick: () => setWidget('prayer_times') }
                ].map(({ icon: Icon, label, onClick }) => (
                  <Button
                    key={label}
                    onClick={onClick}
                    variant="outline"
                    className="h-20 flex-col gap-2 bg-white/10 border-white/20 hover:bg-white/20 text-white"
                  >
                    <Icon size={24} />
                    <span className="text-sm">{label}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      case 'calendar':
        return (
          <Card className="bg-gradient-to-br from-green-900/20 to-blue-900/20 border-green-500/30 backdrop-blur-md animate-slide-up">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
                <Camera className="text-green-400" size={36} />
                Today's Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { time: '9:00 AM', task: 'Morning Meditation', color: 'bg-purple-500' },
                  { time: '10:30 AM', task: 'Team Meeting', color: 'bg-blue-500' },
                  { time: '2:00 PM', task: 'Workout Session', color: 'bg-red-500' },
                  { time: '4:00 PM', task: 'Project Review', color: 'bg-yellow-500' },
                  { time: '7:00 PM', task: 'Dinner with Family', color: 'bg-green-500' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                    <span className="text-white font-medium w-20">{item.time}</span>
                    <span className="text-blue-200 flex-1">{item.task}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      case 'weather':
        return (
          <Card className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border-cyan-500/30 backdrop-blur-md animate-slide-up">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
                <Sun className="text-yellow-400" size={36} />
                Weather Today
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className="text-6xl font-bold text-white mb-2">24°C</div>
                <div className="text-xl text-blue-200 mb-4">Partly Cloudy</div>
                <div className="flex justify-center items-center gap-8">
                  <div className="text-center">
                    <CloudRain className="text-blue-400 mx-auto mb-2" size={32} />
                    <div className="text-white">20%</div>
                    <div className="text-sm text-blue-200">Rain</div>
                  </div>
                  <div className="text-center">
                    <div className="text-white text-2xl mb-2">💨</div>
                    <div className="text-white">15 km/h</div>
                    <div className="text-sm text-blue-200">Wind</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, index) => (
                  <div key={day} className="text-center p-2 bg-white/10 rounded">
                    <div className="text-blue-200 text-sm">{day}</div>
                    <div className="text-2xl my-1">{index === 0 ? '☀️' : index === 1 ? '⛅' : '🌧️'}</div>
                    <div className="text-white text-sm">{22 + index}°</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      case 'mood':
        return (
          <Card className="bg-gradient-to-br from-pink-900/20 to-purple-900/20 border-pink-500/30 backdrop-blur-md animate-slide-up">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
                <Heart className="text-pink-400 animate-pulse" size={36} />
                Mood Check-in
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="mb-6">
                <p className="text-xl text-pink-200 mb-4">Current Mood: {moodAnalysis.emoji} {moodAnalysis.current_mood}</p>
                <p className="text-md text-pink-200 mb-4">Energy Level: {moodAnalysis.energy_level}</p>
                <div className="flex justify-center gap-4 mb-6">
                  {['😊', '😌', '😐', '😔', '😴'].map((emoji, index) => (
                    <button
                      key={index}
                      className={`text-4xl p-3 rounded-full transition-all hover:scale-110 ${
                        emoji === moodAnalysis.emoji ? 'bg-white/30' : 'bg-white/10 hover:bg-white/20'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-white/10 p-4 rounded-lg mb-4">
                <p className="text-white mb-3">Recommendations:</p>
                <ul className="text-left mb-4 text-pink-200">
                  {moodAnalysis.recommendations.map((rec, index) => (
                    <li key={index} className="mb-1">• {rec}</li>
                  ))}
                </ul>
                <Button className="bg-pink-500 hover:bg-pink-600 text-white">
                  <Music className="mr-2" size={16} />
                  Play Calming Music
                </Button>
              </div>
              <p className="text-sm text-pink-300">Remember: You're doing great! 💖</p>
              
              {/* Add camera for mood detection if not visible */}
              {!cameraActive && (
                <div className="mt-4">
                  <Button
                    onClick={startCamera}
                    className="bg-purple-500 hover:bg-purple-600 text-white"
                  >
                    <Camera className="mr-2" size={16} />
                    Enable Mood Detection
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );

      case 'clock':
        return (
          <Card className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border-indigo-500/30 backdrop-blur-md animate-slide-up">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
                <Clock className="text-indigo-400" size={36} />
                Current Time
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-8xl font-bold text-white mb-4 font-mono animate-pulse-glow">
                {currentTime || new Date().toLocaleTimeString()}
              </div>
              <div className="text-2xl text-indigo-200 mb-6">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 p-4 rounded-lg">
                  <div className="text-3xl mb-2">🌅</div>
                  <div className="text-white">Sunrise</div>
                  <div className="text-indigo-200">6:42 AM</div>
                </div>
                <div className="bg-white/10 p-4 rounded-lg">
                  <div className="text-3xl mb-2">🌇</div>
                  <div className="text-white">Sunset</div>
                  <div className="text-indigo-200">7:23 PM</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'quotes':
        return (
          <Card className="bg-gradient-to-br from-amber-900/20 to-orange-900/20 border-amber-500/30 backdrop-blur-md animate-slide-up">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
                <Quote className="text-amber-400" size={36} />
                Daily Inspiration
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="mb-6">
                <Quote className="text-amber-400 mx-auto mb-4" size={48} />
                <blockquote className="text-2xl text-white font-light italic leading-relaxed mb-4">
                  "The future belongs to those who believe in the beauty of their dreams."
                </blockquote>
                <cite className="text-amber-200 text-lg">— Eleanor Roosevelt</cite>
              </div>
              <div className="bg-white/10 p-4 rounded-lg">
                <p className="text-amber-100 mb-3">Today's Affirmation:</p>
                <p className="text-white font-medium">I am capable, confident, and ready to embrace new opportunities.</p>
              </div>
            </CardContent>
          </Card>
        );

      case 'voice_notes':
        return (
          <Card className="bg-gradient-to-br from-teal-900/20 to-green-900/20 border-teal-500/30 backdrop-blur-md animate-slide-up">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
                <Mic className="text-teal-400" size={36} />
                Voice Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="bg-white/10 p-4 rounded-lg mb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Play className="text-teal-400" size={16} />
                    <span className="text-white font-medium">Last Note</span>
                    <span className="text-teal-200 text-sm ml-auto">2 hours ago</span>
                  </div>
                  <p className="text-teal-100">
                    "Remember to pick up groceries on the way home. Also, call mom about weekend plans."
                  </p>
                </div>
              </div>
              <div className="text-center">
                <Button className="bg-teal-500 hover:bg-teal-600 text-white mb-4">
                  <Mic className="mr-2" size={16} />
                  Record New Note
                </Button>
                <p className="text-sm text-teal-300">
                  Tap and hold to record your thoughts
                </p>
              </div>
              <div className="mt-6 space-y-2">
                <div className="text-white text-sm">Recent Notes:</div>
                {[
                  "Meeting notes from client call",
                  "Ideas for weekend project",
                  "Shopping list for dinner party"
                ].map((note, index) => (
                  <div key={index} className="bg-white/5 p-2 rounded text-teal-200 text-sm">
                    • {note}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      case 'outfit_preview':
        return (
          <Card className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border-purple-500/30 backdrop-blur-md animate-slide-up">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
                <Camera className="text-purple-400" size={36} />
                Outfit Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                {cameraActive ? (
                  <div className="relative">
                    <video
                      ref={videoRef}
                      className="w-full h-64 object-cover rounded-lg border-2 border-purple-400"
                      autoPlay
                      playsInline
                      muted
                      width="640"
                      height="360"
                      id="camera-video"
                      onLoadedMetadata={() => console.log('Video metadata loaded')}
                      onPlay={() => console.log('Video started playing')}
                      onError={(e) => console.error('Video element error:', e)}
                    />
                    <div className="absolute top-2 right-2">
                      <Button
                        onClick={stopCamera}
                        variant="destructive"
                        size="sm"
                      >
                        Stop Camera
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-64 bg-white/10 rounded-lg border-2 border-dashed border-purple-400 flex items-center justify-center">
                    <div className="text-center">
                      <Camera className="text-purple-400 mx-auto mb-4" size={64} />
                      <p className="text-white mb-4">Camera Preview</p>
                      <Button
                        onClick={startCamera}
                        className="bg-purple-500 hover:bg-purple-600 text-white animate-pulse-glow"
                        style={{ fontWeight: 'bold', padding: '10px 20px', fontSize: '16px' }}
                      >
                        Enable Camera
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 p-4 rounded-lg">
                  <h4 className="text-white font-medium mb-2">Style Analysis</h4>
                  <div className="space-y-1 text-sm">
                    <div className="text-purple-200">• Color: {outfitAnalysis.dominant_color}</div>
                    <div className="text-purple-200">• Style: {outfitAnalysis.style_type}</div>
                    <div className="text-purple-200">• Fit: {outfitAnalysis.fit}</div>
                    <div className="text-purple-200 mt-2">• Confidence: {outfitAnalysis.confidence}%</div>
                  </div>
                </div>
                <div className="bg-white/10 p-4 rounded-lg">
                  <h4 className="text-white font-medium mb-2">Recommendations</h4>
                  <div className="space-y-1 text-sm">
                    {outfitAnalysis.recommendations.map((rec, index) => (
                      <div key={index} className="text-purple-200">• {rec}</div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="mt-4 text-center">
                {analysisInProgress ? (
                  <p className="text-purple-300 text-sm animate-pulse">
                    Analyzing your outfit...
                  </p>
                ) : (
                  <Button 
                    onClick={analyzeFromCamera} 
                    className="bg-purple-500 hover:bg-purple-600 text-white"
                    disabled={!cameraActive}
                  >
                    <Camera className="mr-2" size={16} />
                    Analyze Again
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );

      case 'prayer_times':
        return <PrayerTimesWidget userLocation={{}} />;

      case 'transportation':
        return <TransportationWidget />;

      case 'security_cameras':
        return <SecurityCameraWidget />;

      case 'waste_collection':
        return <WasteCollectionWidget userLocation={{}} />;

      default:
        return (
          <Card className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border-blue-500/30 backdrop-blur-md animate-fade-in">
            <CardHeader className="text-center">
              <CardTitle className="text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
                <Sparkles className="text-yellow-400 animate-pulse" size={40} />
                Welcome to MindSpace Mirror
                <Sparkles className="text-yellow-400 animate-pulse" size={40} />
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-xl text-blue-200 mb-6">
                Your intelligent reflection companion
              </p>
            </CardContent>
          </Card>
        );
    }
  };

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
    
    // Return empty cleanup function for other cases
    return () => {};
  }, [cameraActive, widget, analyzeFromCamera, analysisInProgress]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-4">
            MindSpace Mirror
          </h1>
          <p className="text-xl text-gray-300">Your Intelligent Reflection Companion</p>
        </div>
        
        {renderWidget()}
        
        <div className="mt-8 text-center">
          <div className="flex justify-center gap-2 mb-4">
            {['welcome', 'calendar', 'weather', 'mood', 'clock', 'quotes', 'voice_notes', 'outfit_preview'].map((w) => (
              <button
                key={w}
                onClick={() => setWidget(w)}
                className={`w-3 h-3 rounded-full transition-all ${
                  widget === w ? 'bg-white' : 'bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
          <p className="text-gray-400 text-sm">
            Current Widget: <span className="text-blue-400 capitalize">{widget.replace('_', ' ')}</span>
          </p>
          
          {/* Add a direct camera test button */}
          <Button 
            onClick={() => {
              // Navigate to the camera testing component
              window.location.href = '/camera-test';
            }}
            className="mt-4 bg-green-500 hover:bg-green-600 text-white"
          >
            Launch Camera Test Tool
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FuturisticMirrorUI;
