import React from 'react';
import FuturisticMirrorUI from './pages/FuturisticMirrorUI';
import CameraTest from './pages/CameraTest';
import './App.css';

function App() {
  // Simple route handling based on path
  const path = window.location.pathname;
  
  return (
    <div className="App">
      {path === '/camera-test' ? (
        <CameraTest />
      ) : (
        <FuturisticMirrorUI />
      )}
    </div>
  );
}

export default App;
