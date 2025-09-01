import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Sun, CloudRain } from 'lucide-react';
import { WeatherData, NotificationData } from '../types';
import socketService from '../services/socket';

interface WeatherWidgetProps {
  weatherData: WeatherData;
  onWeatherUpdate: (data: WeatherData) => void;
  onNotification: (notification: NotificationData) => void;
  userLocation?: {
    latitude?: number;
    longitude?: number;
    city?: string;
  };
}

const WeatherWidget: React.FC<WeatherWidgetProps> = ({ 
  weatherData, 
  onWeatherUpdate, 
  onNotification,
  userLocation 
}) => {
  const handleRefreshWeather = () => {
    // Request fresh weather data with location
    if (socketService.isSocketConnected()) {
      socketService.getSocket()?.emit('request_weather', userLocation);
      onNotification({
        message: 'Requesting fresh weather data...',
        type: 'info'
      });
    } else {
      // Build URL with location parameters
      let url = 'http://localhost:3002/api/weather';
      
      if (userLocation) {
        const params = new URLSearchParams();
        if (userLocation.latitude && userLocation.longitude) {
          params.append('lat', userLocation.latitude.toString());
          params.append('lon', userLocation.longitude.toString());
        } else if (userLocation.city) {
          params.append('city', userLocation.city);
        }
        
        if (params.toString()) {
          url += '?' + params.toString();
        }
      }
      
      fetch(url)
        .then(response => response.json())
        .then(data => {
          onWeatherUpdate(data);
          onNotification({
            message: `Weather updated for ${data.location}`,
            type: 'success'
          });
        })
        .catch(error => {
          console.error('Error fetching weather data:', error);
          onNotification({
            message: 'Failed to update weather data',
            type: 'error'
          });
        });
    }
  };

  return (
    <Card className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border-cyan-500/30 backdrop-blur-md animate-slide-up">
      <CardHeader>
        <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
          <Sun className="text-yellow-400" size={36} />
          Weather in {weatherData.location}
        </CardTitle>
        {userLocation && (
          <div className="text-sm text-blue-200 mt-2">
            {userLocation.latitude && userLocation.longitude ? (
              `📍 Location: ${userLocation.latitude.toFixed(2)}, ${userLocation.longitude.toFixed(2)}`
            ) : userLocation.city ? (
              `📍 Location: ${userLocation.city}`
            ) : (
              '📍 Location: Not detected'
            )}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="text-center mb-6">
          <div className="text-6xl font-bold text-white mb-2">{weatherData.temperature}°C</div>
          <div className="text-xl text-blue-200 mb-4">{weatherData.condition}</div>
          <div className="flex justify-center items-center gap-8">
            <div className="text-center">
              <CloudRain className="text-blue-400 mx-auto mb-2" size={32} />
              <div className="text-white">{weatherData.humidity}%</div>
              <div className="text-sm text-blue-200">Humidity</div>
            </div>
            <div className="text-center">
              <div className="text-white text-2xl mb-2">💨</div>
              <div className="text-white">{weatherData.wind} km/h</div>
              <div className="text-sm text-blue-200">Wind</div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {weatherData.forecast.map((day, index) => (
            <div key={index} className="text-center p-2 bg-white/10 rounded">
              <div className="text-blue-200 text-sm">{day.day}</div>
              <div className="text-2xl my-1">
                {day.condition.includes('Sunny') ? '☀️' : 
                 day.condition.includes('Cloudy') ? '⛅' : '🌧️'}
              </div>
              <div className="text-white text-sm">{day.high}°</div>
              <div className="text-white/70 text-xs">{day.low}°</div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center space-y-2">
          <Button 
            onClick={handleRefreshWeather}
            className="bg-blue-500 hover:bg-blue-600 text-white mr-2"
          >
            Refresh Weather Data
          </Button>
          <Button 
            onClick={() => {
              // Test with New York coordinates
              const testLocation = { latitude: 40.7128, longitude: -74.0060 };
              if (socketService.isSocketConnected()) {
                socketService.getSocket()?.emit('request_weather', testLocation);
              } else {
                fetch(`http://localhost:3002/api/weather?lat=${testLocation.latitude}&lon=${testLocation.longitude}`)
                  .then(response => response.json())
                  .then(data => {
                    onWeatherUpdate(data);
                    onNotification({
                      message: `Test weather updated for ${data.location}`,
                      type: 'success'
                    });
                  })
                  .catch(error => {
                    console.error('Error fetching test weather data:', error);
                    onNotification({
                      message: 'Failed to update test weather data',
                      type: 'error'
                    });
                  });
              }
            }}
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            Test NYC Weather
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default WeatherWidget;
