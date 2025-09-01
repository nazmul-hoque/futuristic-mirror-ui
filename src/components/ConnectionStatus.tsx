import React from 'react';

interface ConnectionStatusProps {
  status: 'connected' | 'connecting' | 'disconnected' | 'fallback';
  className?: string;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ status, className = '' }) => {
  // Map status to colors and messages
  const statusConfig = {
    connected: {
      color: 'bg-green-500',
      message: 'Server Connected',
      animation: 'animate-pulse'
    },
    connecting: {
      color: 'bg-blue-500',
      message: 'Connecting...',
      animation: 'animate-pulse'
    },
    disconnected: {
      color: 'bg-red-500',
      message: 'Server Disconnected',
      animation: 'animate-pulse'
    },
    fallback: {
      color: 'bg-yellow-500',
      message: 'Running in Offline Mode',
      animation: 'animate-pulse'
    }
  };

  const config = statusConfig[status];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className={`inline-block w-2 h-2 rounded-full ${config.color} ${config.animation}`}></span>
      <span className="text-xs text-gray-300">
        {config.message}
      </span>
    </div>
  );
};

export default ConnectionStatus;
