import socketService from '../services/socket';
import { WidgetType, WeatherData, NotificationData } from '../types';

/**
 * Sets up socket connection and event listeners
 */
export const setupSocketConnection = (
  onWidgetChange: (widget: WidgetType) => void,
  onWeatherUpdate: (data: WeatherData) => void,
  onNotification: (notification: NotificationData) => void,
  onConnectionStatusChange: (status: string) => void
) => {
  const socket = socketService.connect();

  if (!socket) {
    console.error('Failed to establish socket connection');
    return null;
  }

  // Listen for widget updates
  socket.on('update_ui', (data: { type: WidgetType }) => {
    onWidgetChange(data.type);
  });

  // Listen for weather updates
  socket.on('weather_update', (data: WeatherData) => {
    onWeatherUpdate(data);
    onNotification({
      message: 'Weather data updated from server',
      type: 'info'
    });
  });

  // Listen for connection status changes
  socket.on('connect', () => {
    onConnectionStatusChange('connected');
    onNotification({
      message: 'Connected to server',
      type: 'success'
    });
  });

  socket.on('disconnect', () => {
    onConnectionStatusChange('disconnected');
    onNotification({
      message: 'Disconnected from server - using fallback mode',
      type: 'warning'
    });
  });

  socket.on('connect_error', () => {
    onConnectionStatusChange('fallback');
    onNotification({
      message: 'Connection failed - operating in standalone mode',
      type: 'info'
    });
  });

  return socket;
};

/**
 * Cleanup socket connection
 */
export const cleanupSocketConnection = () => {
  const socket = socketService.getSocket();
  if (socket) {
    socket.off('update_ui');
    socket.off('weather_update');
    socket.off('connect');
    socket.off('disconnect');
    socket.off('connect_error');
  }
  socketService.disconnect();
};

/**
 * Request weather data from server
 */
export const requestWeatherData = (
  onSuccess: (data: WeatherData) => void,
  onError: (error: Error) => void,
  locationData?: { latitude?: number; longitude?: number; city?: string }
) => {
  if (socketService.isSocketConnected()) {
    // Send location data with the weather request
    socketService.getSocket()?.emit('request_weather', locationData);
  } else {
    // Fallback to direct API call with location parameters
    let url = 'http://localhost:3002/api/weather';
    
    if (locationData) {
      const params = new URLSearchParams();
      if (locationData.latitude && locationData.longitude) {
        params.append('lat', locationData.latitude.toString());
        params.append('lon', locationData.longitude.toString());
      } else if (locationData.city) {
        params.append('city', locationData.city);
      }
      
      if (params.toString()) {
        url += '?' + params.toString();
      }
    }
    
    fetch(url)
      .then(response => response.json())
      .then(onSuccess)
      .catch(onError);
  }
};
