import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Heart, Music, Camera } from 'lucide-react';
import { MoodAnalysis } from '../types';

interface MoodWidgetProps {
  moodAnalysis: MoodAnalysis;
  isPlayingMusic: boolean;
  isDemoMode: boolean;
  currentTrack: string;
  cameraActive: boolean;
  onToggleMusic: () => void;
  onTrackSelect: (trackKey: string) => void;
  onStartCamera: () => void;
  audioRef: React.MutableRefObject<HTMLAudioElement | null>;
  gainNodeRef: React.MutableRefObject<GainNode | null>;
  audioContextRef: React.MutableRefObject<AudioContext | null>;
}

const MoodWidget: React.FC<MoodWidgetProps> = ({
  moodAnalysis,
  isPlayingMusic,
  isDemoMode,
  currentTrack,
  cameraActive,
  onToggleMusic,
  onTrackSelect,
  onStartCamera,
  audioRef,
  gainNodeRef,
  audioContextRef
}) => {
  const musicTracks = {
    calm: '/audio/calm.mp3',
    happy: '/audio/happy.mp3',
    sad: '/audio/sad.mp3',
    angry: '/audio/angry.mp3',
    relaxed: '/audio/relaxed.mp3'
  };

  return (
    <Card className="bg-gradient-to-br from-pink-900/20 to-purple-900/20 border-pink-500/30 backdrop-blur-md animate-slide-up">
      <CardHeader>
        <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
          <Heart className="text-pink-400 animate-pulse" size={36} />
          Mood Check-in
          {isPlayingMusic && (
            <span className="ml-auto flex items-center text-sm text-pink-300">
              <Music className="text-pink-400 animate-pulse mr-1" size={16} />
              Music Playing
            </span>
          )}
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
          <Button 
            onClick={onToggleMusic}
            className={`${isPlayingMusic ? 'bg-pink-700' : 'bg-pink-500'} hover:bg-pink-600 text-white mb-2`}
          >
            <Music className="mr-2" size={16} />
            {isPlayingMusic ? 'Pause Music' : 'Play Calming Music'}
          </Button>
          
          {isPlayingMusic && (
            <div className="mt-3 space-y-3">
              <div>
                <label className="block text-sm text-pink-200 mb-1">Volume</label>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.1" 
                  defaultValue="0.5"
                  className="w-full"
                  onChange={(e) => {
                    const volume = parseFloat(e.target.value);
                    if (isDemoMode && gainNodeRef.current && audioContextRef.current && audioContextRef.current.state !== 'closed') {
                      // Control Web Audio API volume
                      gainNodeRef.current.gain.setValueAtTime(volume * 0.1, audioContextRef.current.currentTime);
                    } else if (audioRef.current) {
                      // Control HTML5 audio volume
                      audioRef.current.volume = volume;
                    }
                  }}
                />
              </div>
              
              <div>
                <label className="block text-sm text-pink-200 mb-1">Select Mood</label>
                <div className="grid grid-cols-5 gap-1">
                  {Object.keys(musicTracks).map(trackKey => (
                    <button
                      key={trackKey}
                      onClick={() => onTrackSelect(trackKey)}
                      className={`p-2 text-xs rounded transition-all ${
                        currentTrack === trackKey 
                          ? 'bg-pink-500 text-white' 
                          : 'bg-white/10 text-pink-200 hover:bg-white/20'
                      }`}
                    >
                      {trackKey.charAt(0).toUpperCase() + trackKey.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="hidden">
                <audio
                  ref={audioRef}
                  src={musicTracks[currentTrack as keyof typeof musicTracks]}
                  loop
                  onPlay={() => console.log('Audio started playing')}
                  onPause={() => console.log('Audio paused')}
                  onEnded={() => console.log('Audio ended')}
                  onError={(e) => console.error('Audio error:', e)}
                />
              </div>
            </div>
          )}
        </div>
        <p className="text-sm text-pink-300">Remember: You're doing great! 💖</p>
        
        {/* Add camera for mood detection if not visible */}
        {!cameraActive && (
          <div className="mt-4">
            <Button
              onClick={onStartCamera}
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
};

export default MoodWidget;
