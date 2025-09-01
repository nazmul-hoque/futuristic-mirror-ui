import React, { useEffect } from 'react';
import { Button } from './ui/button';
import { Music, Volume2, Info } from 'lucide-react';

interface AudioEnableDialogProps {
  onEnable: () => void;
  onCancel: () => void;
  trackName?: string;
}

const AudioEnableDialog: React.FC<AudioEnableDialogProps> = ({ onEnable, onCancel, trackName = 'calming' }) => {
  // Add event listeners for user interaction
  useEffect(() => {
    const handleUserInteraction = () => {
      // We could automatically trigger onEnable here, but it's better to let the user
      // explicitly click the button for a better user experience
    };

    // Add these event listeners to prepare the browser for audio playback
    document.addEventListener('click', handleUserInteraction, { once: true });
    document.addEventListener('touchstart', handleUserInteraction, { once: true });
    
    return () => {
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('touchstart', handleUserInteraction);
    };
  }, []);

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-gradient-to-br from-purple-900/90 to-pink-900/90 p-6 rounded-lg shadow-lg max-w-md w-full border border-pink-500/50 backdrop-blur-md">
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <Music className="text-pink-400" />
          Enable Audio
        </h2>
        
        <div className="bg-black/20 p-3 rounded-md mb-6 border border-pink-500/30">
          <div className="flex items-start gap-2">
            <Info size={20} className="text-blue-300 mt-0.5 flex-shrink-0" />
            <p className="text-gray-200 text-sm">
              Modern browsers require user interaction before allowing audio playback. 
              This is a privacy and user experience feature designed to prevent unexpected sounds.
            </p>
          </div>
        </div>
        
        <p className="text-gray-200 mb-6 flex items-center gap-2">
          <Volume2 className="text-pink-400 animate-pulse" size={20} />
          Click the button below to enable {trackName} music playback.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <Button
            variant="outline"
            className="bg-transparent border-white/20 text-white hover:bg-white/10"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button 
            className="bg-pink-500 hover:bg-pink-600 text-white animate-pulse-slow"
            onClick={onEnable}
          >
            <Music className="mr-2" size={16} />
            Enable Music
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AudioEnableDialog;
