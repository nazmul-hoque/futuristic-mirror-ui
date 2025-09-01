import React, { useState, useEffect } from 'react';
import { Heart, Music, Camera, Play, Pause } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

interface MoodAnalysis {
  current_mood: string;
  energy_level: string;
  recommendations: string[];
  emoji: string;
}

interface MoodWidgetProps {
  moodAnalysis: MoodAnalysis;
  isPlayingMusic: boolean;
  isDemoMode: boolean;
  currentTrack: string;
  cameraActive: boolean;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  gainNodeRef: React.RefObject<GainNode | null>;
  audioContextRef: React.RefObject<AudioContext | null>;
  onToggleMusic: () => void;
  onTrackSelect: (track: string) => void;
  onStartCamera: () => void;
}

const MoodWidget: React.FC<MoodWidgetProps> = ({
  moodAnalysis,
  isPlayingMusic,
  isDemoMode,
  currentTrack,
  cameraActive,
  audioRef,
  onToggleMusic,
  onTrackSelect,
  onStartCamera,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good morning!';
    if (hour < 18) return 'Good afternoon!';
    return 'Good evening!';
  };

  const getMoodColor = (mood: string) => {
    switch (mood.toLowerCase()) {
      case 'happy':
      case 'excited':
      case 'joyful':
        return 'text-yellow-400';
      case 'calm':
      case 'peaceful':
      case 'serene':
        return 'text-blue-400';
      case 'energetic':
      case 'motivated':
      case 'focused':
        return 'text-green-400';
      case 'melancholy':
      case 'reflective':
        return 'text-purple-400';
      default:
        return 'text-gray-400';
    }
  };

  const getEnergyColor = (energy: string) => {
    switch (energy.toLowerCase()) {
      case 'high':
      case 'very high':
        return 'text-red-400';
      case 'moderate':
      case 'medium':
        return 'text-yellow-400';
      case 'low':
      case 'very low':
        return 'text-blue-400';
      default:
        return 'text-gray-400';
    }
  };

  const musicTracks = [
    { key: 'calm', name: 'Calm & Relaxing', icon: '🌊' },
    { key: 'happy', name: 'Happy & Uplifting', icon: '☀️' },
    { key: 'energetic', name: 'Energetic & Motivating', icon: '⚡' },
    { key: 'focused', name: 'Focused & Productive', icon: '🎯' },
    { key: 'melancholy', name: 'Melancholy & Reflective', icon: '🌙' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-900 via-purple-900 to-indigo-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">{getGreeting()}</h1>
          <p className="text-xl text-pink-200 mb-1">{formatTime(currentTime)}</p>
          <div className="text-lg text-pink-300">How are you feeling today?</div>
        </div>

        {/* Current Mood Analysis */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-6 w-6 text-pink-400" />
              <span>Current Mood</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-6">
              <div className="text-8xl mb-4">{moodAnalysis.emoji}</div>
              <h2 className={`text-3xl font-bold mb-2 ${getMoodColor(moodAnalysis.current_mood)}`}>
                {moodAnalysis.current_mood}
              </h2>
              <p className={`text-xl ${getEnergyColor(moodAnalysis.energy_level)}`}>
                Energy Level: {moodAnalysis.energy_level}
              </p>
            </div>

            {/* Recommendations */}
            <div className="bg-white/5 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-3 text-pink-300">Recommendations</h3>
              <div className="space-y-2">
                {moodAnalysis.recommendations.map((rec, index) => (
                  <div key={index} className="flex items-center space-x-2 text-gray-200">
                    <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Music Player */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Music className="h-6 w-6 text-purple-400" />
              <span>Mood Music</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Track Selection */}
              <div>
                <label htmlFor="track-select" className="block text-sm font-medium text-gray-300 mb-2">
                  Select Mood Track
                </label>
                <select
                  id="track-select"
                  value={currentTrack}
                  onChange={(e) => onTrackSelect(e.target.value)}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {musicTracks.map((track) => (
                    <option key={track.key} value={track.key}>
                      {track.icon} {track.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Audio Controls */}
              <div className="flex items-center justify-center space-x-4">
                <Button
                  onClick={onToggleMusic}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-full"
                >
                  {isPlayingMusic ? (
                    <>
                      <Pause className="h-5 w-5 mr-2" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5 mr-2" />
                      Play
                    </>
                  )}
                </Button>

                {isDemoMode && (
                  <div className="text-sm text-purple-300 bg-purple-500/20 px-3 py-1 rounded-full">
                    Demo Mode
                  </div>
                )}
              </div>

              {/* Audio Element with Captions */}
              {audioRef.current && (
                <div className="mt-4">
                  <audio
                    ref={audioRef}
                    controls
                    className="w-full"
                    aria-label="Mood music player"
                  >
                    <track kind="captions" src="" label="English" />
                    Your browser does not support the audio element.
                  </audio>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Camera Integration */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Camera className="h-6 w-6 text-indigo-400" />
              <span>Mood Camera</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              {cameraActive ? (
                <div className="bg-green-500/20 border border-green-400/30 rounded-lg p-4">
                  <div className="text-green-400 text-sm mb-2">Camera Active</div>
                  <p className="text-gray-300 text-sm">
                    Camera is currently analyzing your mood and expressions
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-gray-300">
                    Enable your camera to get real-time mood analysis and personalized recommendations
                  </p>
                  <Button
                    onClick={onStartCamera}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg"
                  >
                    <Camera className="h-5 w-5 mr-2" />
                    Start Camera Analysis
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MoodWidget;
