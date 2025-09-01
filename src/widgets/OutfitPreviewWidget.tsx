import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Camera } from 'lucide-react';
import { OutfitAnalysis } from '../types';

interface OutfitPreviewWidgetProps {
  cameraActive: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  outfitAnalysis: OutfitAnalysis;
  analysisInProgress: boolean;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onAnalyze: () => void;
}

const OutfitPreviewWidget: React.FC<OutfitPreviewWidgetProps> = ({
  cameraActive,
  videoRef,
  outfitAnalysis,
  analysisInProgress,
  onStartCamera,
  onStopCamera,
  onAnalyze
}) => {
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
                  onClick={onStopCamera}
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
                  onClick={onStartCamera}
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
              onClick={onAnalyze} 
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
};

export default OutfitPreviewWidget;
