import React, { useState, useRef, useEffect } from 'react';

const CameraTest: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deviceInfo, setDeviceInfo] = useState<string>('');

  // On mount, check for media devices
  useEffect(() => {
    const checkMediaDevices = async () => {
      try {
        setDeviceInfo(`MediaDevices API supported: ${!!navigator.mediaDevices}`);
        
        if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoDevices = devices.filter(device => device.kind === 'videoinput');
          setDeviceInfo(prev => `${prev}\nVideo devices found: ${videoDevices.length}`);
          
          if (videoDevices.length > 0) {
            videoDevices.forEach((device, index) => {
              setDeviceInfo(prev => `${prev}\nDevice ${index + 1}: ${device.label || 'Label not available'}`);
            });
          }
        }
      } catch (err) {
        setDeviceInfo(prev => `${prev}\nError enumerating devices: ${err}`);
      }
    };
    
    checkMediaDevices();
  }, []);

  const startCamera = async () => {
    setErrorMessage(null);
    
    if (!navigator.mediaDevices) {
      setErrorMessage('MediaDevices API is not supported in this browser');
      return;
    }
    
    try {
      const constraints = { 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      };
      
      console.log('Requesting user media with constraints:', constraints);
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Use the play() promise to catch any autoplay issues
        try {
          await videoRef.current.play();
          setIsActive(true);
          console.log('Camera started successfully');
        } catch (playError: any) {
          console.error('Error playing video:', playError);
          setErrorMessage(`Could not play video: ${playError.message || 'Unknown error'}`);
        }
      } else {
        setErrorMessage('Video element reference is not available');
      }
    } catch (err: any) {
      console.error('Error accessing camera:', err);
      setErrorMessage(`Camera error: ${err.message || 'Unknown error'}`);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      
      tracks.forEach(track => {
        track.stop();
      });
      
      videoRef.current.srcObject = null;
      setIsActive(false);
      console.log('Camera stopped');
    }
  };

  return (
    <div style={{ 
      maxWidth: '800px', 
      margin: '0 auto', 
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f5f5f5',
      borderRadius: '10px'
    }}>
      <h1 style={{ color: '#333', textAlign: 'center' }}>Camera Test</h1>
      
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <button 
          onClick={() => window.location.href = '/'}
          style={{
            padding: '8px 16px',
            backgroundColor: '#3f51b5',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Back to Mirror UI
        </button>
      </div>
      
      <div style={{ 
        border: '1px solid #ddd', 
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: '#000',
        height: '400px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        margin: '20px 0'
      }}>
        {isActive ? (
          <video 
            ref={videoRef}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            autoPlay 
            playsInline
            muted
          />
        ) : (
          <div style={{ color: '#fff', textAlign: 'center' }}>
            Camera preview will appear here
          </div>
        )}
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
        <button 
          onClick={startCamera}
          disabled={isActive}
          style={{
            padding: '10px 20px',
            backgroundColor: isActive ? '#ccc' : '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isActive ? 'default' : 'pointer'
          }}
        >
          Start Camera
        </button>
        <button 
          onClick={stopCamera}
          disabled={!isActive}
          style={{
            padding: '10px 20px',
            backgroundColor: !isActive ? '#ccc' : '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: !isActive ? 'default' : 'pointer'
          }}
        >
          Stop Camera
        </button>
      </div>
      
      {errorMessage && (
        <div style={{ 
          padding: '10px', 
          backgroundColor: '#ffebee', 
          color: '#c62828',
          borderRadius: '4px',
          marginBottom: '20px'
        }}>
          <strong>Error:</strong> {errorMessage}
        </div>
      )}
      
      <div style={{ 
        padding: '10px', 
        backgroundColor: '#e8f5e9', 
        borderRadius: '4px',
        fontFamily: 'monospace',
        whiteSpace: 'pre-line'
      }}>
        <strong>Device Information:</strong>
        <br />
        {deviceInfo || 'Checking device information...'}
      </div>
    </div>
  );
};

export default CameraTest;
