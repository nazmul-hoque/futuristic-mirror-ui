import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { 
  Camera, 
  VideoOff, 
  Eye, 
  Volume2,
  VolumeX,
  Download,
  Pause,
  AlertTriangle,
  Shield,
  Wifi,
  WifiOff,
  Maximize,
  Minimize,
  RefreshCw,
  Circle,
  MoreVertical
} from 'lucide-react';

interface SecurityCameraWidgetProps {
  className?: string;
}

interface CameraStream {
  id: string;
  name: string;
  location: string;
  status: 'online' | 'offline' | 'loading' | 'error';
  isRecording: boolean;
  hasMotionDetection: boolean;
  lastMotionTime?: Date;
  streamUrl?: string;
  thumbnailUrl?: string;
}

interface MotionEvent {
  id: string;
  cameraId: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high';
  description: string;
  thumbnailUrl?: string;
}

const SecurityCameraWidget: React.FC<SecurityCameraWidgetProps> = ({ className }) => {
  // Camera refs for local streams
  const frontYardVideoRef = useRef<HTMLVideoElement>(null);
  const backYardVideoRef = useRef<HTMLVideoElement>(null);
  
  // State management
  const [selectedCamera, setSelectedCamera] = useState<string>('front_yard');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [localStreamActive, setLocalStreamActive] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [connectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connected');
  
  // Mock camera data - in a real app, this would come from your security system API
  const [cameras, setCameras] = useState<CameraStream[]>([
    {
      id: 'front_yard',
      name: 'Front Yard',
      location: 'Main Entrance',
      status: 'online',
      isRecording: true,
      hasMotionDetection: true,
      lastMotionTime: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
      streamUrl: 'rtsp://camera1.local/stream', // Mock RTSP URL
      thumbnailUrl: '/api/cameras/front_yard/thumbnail'
    },
    {
      id: 'back_yard',
      name: 'Back Yard',
      location: 'Garden Area',
      status: 'online',
      isRecording: false,
      hasMotionDetection: true,
      lastMotionTime: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
      streamUrl: 'rtsp://camera2.local/stream', // Mock RTSP URL
      thumbnailUrl: '/api/cameras/back_yard/thumbnail'
    },
    {
      id: 'side_entrance',
      name: 'Side Entrance',
      location: 'Gate Access',
      status: 'offline',
      isRecording: false,
      hasMotionDetection: true,
      streamUrl: 'rtsp://camera3.local/stream'
    },
    {
      id: 'garage',
      name: 'Garage',
      location: 'Vehicle Area',
      status: 'online',
      isRecording: true,
      hasMotionDetection: false,
      streamUrl: 'rtsp://camera4.local/stream'
    }
  ]);

  // Mock recent motion events
  const [motionEvents] = useState<MotionEvent[]>([
    {
      id: '1',
      cameraId: 'front_yard',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      severity: 'medium',
      description: 'Person detected at front entrance'
    },
    {
      id: '2',
      cameraId: 'back_yard',
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
      severity: 'low',
      description: 'Small movement in garden area'
    },
    {
      id: '3',
      cameraId: 'front_yard',
      timestamp: new Date(Date.now() - 1000 * 60 * 90),
      severity: 'high',
      description: 'Vehicle in driveway'
    }
  ]);

  // Get current camera data
  const currentCamera = cameras.find(cam => cam.id === selectedCamera);

  // Start local camera stream (fallback for testing)
  const startLocalStream = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access not supported');
      }

      const constraints = {
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: selectedCamera === 'front_yard' ? 'user' : 'environment'
        },
        audio: audioEnabled
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      const videoRef = selectedCamera === 'front_yard' ? frontYardVideoRef : backYardVideoRef;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setLocalStreamActive(true);
      }
    } catch (error) {
      console.error('Error accessing local camera:', error);
      // Update camera status to reflect the error
      setCameras(prev => prev.map(cam => 
        cam.id === selectedCamera 
          ? { ...cam, status: 'error' as const }
          : cam
      ));
    }
  }, [selectedCamera, audioEnabled]);

  // Stop local camera stream
  const stopLocalStream = useCallback(() => {
    const videoRef = selectedCamera === 'front_yard' ? frontYardVideoRef : backYardVideoRef;
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setLocalStreamActive(false);
    }
  }, [selectedCamera]);

  // Toggle recording
  const toggleRecording = useCallback(() => {
    setIsRecording(prev => !prev);
    setCameras(prev => prev.map(cam => 
      cam.id === selectedCamera 
        ? { ...cam, isRecording: !cam.isRecording }
        : cam
    ));
  }, [selectedCamera]);

  // Refresh camera connection
  const refreshCamera = useCallback(() => {
    setCameras(prev => prev.map(cam => 
      cam.id === selectedCamera 
        ? { ...cam, status: 'loading' as const }
        : cam
    ));
    
    // Simulate reconnection
    setTimeout(() => {
      setCameras(prev => prev.map(cam => 
        cam.id === selectedCamera 
          ? { ...cam, status: 'online' as const }
          : cam
      ));
    }, 2000);
  }, [selectedCamera]);

  // Take snapshot
  const takeSnapshot = useCallback(() => {
    const videoRef = selectedCamera === 'front_yard' ? frontYardVideoRef : backYardVideoRef;
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        ctx.drawImage(videoRef.current, 0, 0);
        
        // Download the snapshot
        const link = document.createElement('a');
        link.download = `${selectedCamera}_snapshot_${new Date().toISOString()}.png`;
        link.href = canvas.toDataURL();
        link.click();
      }
    }
  }, [selectedCamera]);

  // Format time ago
  const timeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  // Auto-refresh camera status
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate random status updates
      setCameras(prev => prev.map(cam => ({
        ...cam,
        lastMotionTime: Math.random() > 0.95 ? new Date() : (cam.lastMotionTime || new Date())
      })));
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Cleanup streams on unmount
  useEffect(() => {
    return () => {
      stopLocalStream();
    };
  }, [stopLocalStream]);

  return (
    <Card className={`${className} bg-gradient-to-br from-slate-900/90 via-slate-800/90 to-slate-900/90 backdrop-blur-xl border-slate-700/50 text-white shadow-2xl`}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
          <div className="flex items-center gap-3">
            <Shield className="text-blue-400" size={28} />
            Security Cameras
          </div>
          <div className="flex items-center gap-2">
            {connectionStatus === 'connected' ? (
              <Wifi className="text-green-400" size={20} />
            ) : (
              <WifiOff className="text-red-400" size={20} />
            )}
            <span className={`text-sm ${connectionStatus === 'connected' ? 'text-green-400' : 'text-red-400'}`}>
              {connectionStatus}
            </span>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Camera Selection Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {cameras.map((camera) => (
            <button
              key={camera.id}
              onClick={() => setSelectedCamera(camera.id)}
              className={`relative p-3 rounded-xl border-2 transition-all duration-300 ${
                selectedCamera === camera.id
                  ? 'border-blue-400 bg-blue-400/20 shadow-lg shadow-blue-400/20'
                  : 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
              }`}
            >
              <div className="flex flex-col items-center space-y-2">
                <div className="relative">
                  <Camera className="text-slate-300" size={24} />
                  <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${
                    camera.status === 'online' ? 'bg-green-400' :
                    camera.status === 'loading' ? 'bg-yellow-400 animate-pulse' :
                    'bg-red-400'
                  }`} />
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-white">{camera.name}</div>
                  <div className="text-xs text-slate-400">{camera.location}</div>
                </div>
                {camera.isRecording && (
                  <Circle className="text-red-400 animate-pulse" size={16} />
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Main Camera Feed */}
        <div className="relative">
          <div className="relative bg-black/50 rounded-xl overflow-hidden border-2 border-slate-600">
            {currentCamera?.status === 'online' ? (
              <div className="relative">
                {localStreamActive ? (
                  <video
                    ref={selectedCamera === 'front_yard' ? frontYardVideoRef : backYardVideoRef}
                    className="w-full h-64 lg:h-80 object-cover"
                    autoPlay
                    playsInline
                    muted={!audioEnabled}
                  />
                ) : (
                  <div className="w-full h-64 lg:h-80 flex items-center justify-center bg-slate-800">
                    <div className="text-center space-y-4">
                      <Camera className="mx-auto text-slate-400" size={48} />
                      <div>
                        <p className="text-slate-300 mb-2">Camera Feed Unavailable</p>
                        <p className="text-xs text-slate-500">
                          In a real deployment, this would show the RTSP stream from your security camera
                        </p>
                      </div>
                      <Button 
                        onClick={startLocalStream}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Use Local Camera (Demo)
                      </Button>
                    </div>
                  </div>
                )}
                
                {/* Camera Info Overlay */}
                <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      currentCamera.status === 'online' ? 'bg-green-400' : 'bg-red-400'
                    } animate-pulse`} />
                    <span className="text-sm font-medium">{currentCamera.name}</span>
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    {currentCamera.location} • {new Date().toLocaleTimeString()}
                  </div>
                </div>

                {/* Recording Indicator */}
                {currentCamera.isRecording && (
                  <div className="absolute top-4 right-4 bg-red-600/90 backdrop-blur-sm rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Circle className="text-white animate-pulse" size={16} />
                      <span className="text-sm font-medium text-white">REC</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-64 lg:h-80 flex items-center justify-center bg-slate-800">
                <div className="text-center space-y-4">
                  {currentCamera?.status === 'loading' ? (
                    <>
                      <RefreshCw className="mx-auto text-blue-400 animate-spin" size={48} />
                      <p className="text-slate-300">Connecting to camera...</p>
                    </>
                  ) : currentCamera?.status === 'error' ? (
                    <>
                      <AlertTriangle className="mx-auto text-red-400" size={48} />
                      <p className="text-slate-300">Camera Error</p>
                      <Button onClick={refreshCamera} variant="destructive" size="sm">
                        Retry Connection
                      </Button>
                    </>
                  ) : (
                    <>
                      <VideoOff className="mx-auto text-slate-400" size={48} />
                      <p className="text-slate-300">Camera Offline</p>
                      <Button onClick={refreshCamera} className="bg-slate-600 hover:bg-slate-700" size="sm">
                        Refresh
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Camera Controls */}
          <div className="flex justify-between items-center mt-4">
            <div className="flex items-center gap-2">
              <Button
                onClick={toggleRecording}
                variant={isRecording ? "destructive" : "default"}
                size="sm"
                className="flex items-center gap-2"
              >
                {isRecording ? <Pause size={16} /> : <Circle size={16} />}
                {isRecording ? 'Stop' : 'Record'}
              </Button>
              
              <Button
                onClick={() => setAudioEnabled(!audioEnabled)}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                {audioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </Button>
              
              <Button
                onClick={takeSnapshot}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
                disabled={!localStreamActive}
              >
                <Download size={16} />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={refreshCamera}
                variant="outline"
                size="sm"
              >
                <RefreshCw size={16} />
              </Button>
              
              <Button
                onClick={() => setIsFullscreen(!isFullscreen)}
                variant="outline"
                size="sm"
              >
                {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
              </Button>
            </div>
          </div>
        </div>

        {/* Recent Motion Events */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Eye className="text-blue-400" size={20} />
            Recent Activity
          </h3>
          
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {motionEvents.slice(0, 5).map((event) => {
              const camera = cameras.find(cam => cam.id === event.cameraId);
              return (
                <div
                  key={event.id}
                  className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-600"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      event.severity === 'high' ? 'bg-red-400' :
                      event.severity === 'medium' ? 'bg-yellow-400' :
                      'bg-green-400'
                    }`} />
                    <div>
                      <div className="text-sm font-medium text-white">{event.description}</div>
                      <div className="text-xs text-slate-400">
                        {camera?.name} • {timeAgo(event.timestamp)}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical size={16} />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        {/* System Status */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-slate-800/50 rounded-lg border border-slate-600">
            <div className="text-2xl font-bold text-green-400">
              {cameras.filter(cam => cam.status === 'online').length}
            </div>
            <div className="text-xs text-slate-400">Online</div>
          </div>
          
          <div className="text-center p-3 bg-slate-800/50 rounded-lg border border-slate-600">
            <div className="text-2xl font-bold text-red-400">
              {cameras.filter(cam => cam.isRecording).length}
            </div>
            <div className="text-xs text-slate-400">Recording</div>
          </div>
          
          <div className="text-center p-3 bg-slate-800/50 rounded-lg border border-slate-600">
            <div className="text-2xl font-bold text-blue-400">
              {motionEvents.length}
            </div>
            <div className="text-xs text-slate-400">Events Today</div>
          </div>
          
          <div className="text-center p-3 bg-slate-800/50 rounded-lg border border-slate-600">
            <div className="text-2xl font-bold text-cyan-400">98%</div>
            <div className="text-xs text-slate-400">Uptime</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(SecurityCameraWidget);
