import React, { Suspense, lazy } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { QueryProvider } from './providers/QueryProvider';
import { ToastContainer } from './components/ToastContainer';
import './App.css';

// Lazy load components for better performance
const FuturisticMirrorUI = lazy(() => import('./pages/FuturisticMirrorUI'));
const CameraTest = lazy(() => import('./pages/CameraTest'));

// Loading component
const LoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-gray-900 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
      <p className="text-gray-400 mt-4 text-lg">Loading Mirror UI...</p>
    </div>
  </div>
);

function App() {
  // Simple route handling based on path
  const path = window.location.pathname;
  
  return (
    <ErrorBoundary>
      <QueryProvider>
        <div className="App">
          <ToastContainer />
          <Suspense fallback={<LoadingFallback />}>
            {path === '/camera-test' ? (
              <CameraTest />
            ) : (
              <FuturisticMirrorUI />
            )}
          </Suspense>
        </div>
      </QueryProvider>
    </ErrorBoundary>
  );
}

export default App;
