const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');

const app = express();
app.use(cors());

// Create HTTP server
const server = http.createServer(app);

// Create Socket.IO server with CORS configured
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for development
    methods: ['GET', 'POST']
  }
});

// Basic home route
app.get('/', (req, res) => {
  res.send('MindSpace Mirror Socket.IO Server is running');
});

// API endpoint for weather data
app.get('/api/weather', async (req, res) => {
  try {
    const { lat, lon, city } = req.query;
    
    let location = 'Your Location';
    
    // If coordinates are provided, try to get city name
    if (lat && lon) {
      try {
        // Use a reverse geocoding API to get city name (using a free service)
        const geoResponse = await fetch(`http://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=demo`);
        if (geoResponse.ok) {
          const geoData = await geoResponse.json();
          if (geoData && geoData[0]) {
            location = `${geoData[0].name}, ${geoData[0].country}`;
          }
        } else {
          // Fallback: use a simple city name mapping for common coordinates
          location = getCityFromCoordinates(parseFloat(lat), parseFloat(lon));
        }
      } catch (error) {
        console.log('Geocoding failed, using fallback:', error.message);
        location = getCityFromCoordinates(parseFloat(lat), parseFloat(lon));
      }
    } else if (city) {
      location = city;
    }
    
    // Generate weather data based on location
    const weatherData = generateWeatherForLocation(location, lat, lon);
    
    res.json(weatherData);
  } catch (error) {
    console.error('Error generating weather data:', error);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

// Helper function to generate weather based on location
function generateWeatherForLocation(location, lat, lon) {
  // Base temperature on latitude (rough approximation)
  let baseTemp = 20; // Default
  if (lat) {
    const latitude = parseFloat(lat);
    // Rough approximation: temperature decreases with distance from equator
    baseTemp = Math.max(5, 30 - Math.abs(latitude) * 0.8);
  }
  
  return {
    location: location,
    temperature: Math.floor(baseTemp + Math.random() * 10 - 5), // Random variation
    condition: ['Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Windy'][Math.floor(Math.random() * 5)],
    humidity: Math.floor(50 + Math.random() * 30), // Random humidity between 50-80%
    wind: Math.floor(5 + Math.random() * 15), // Random wind speed between 5-20 km/h
    forecast: [
      { day: 'Today', high: Math.floor(baseTemp + Math.random() * 5), low: Math.floor(baseTemp - 5 + Math.random() * 5), condition: 'Sunny' },
      { day: 'Tomorrow', high: Math.floor(baseTemp - 2 + Math.random() * 5), low: Math.floor(baseTemp - 6 + Math.random() * 5), condition: 'Partly Cloudy' },
      { day: 'Wednesday', high: Math.floor(baseTemp - 3 + Math.random() * 5), low: Math.floor(baseTemp - 7 + Math.random() * 5), condition: 'Cloudy' },
      { day: 'Thursday', high: Math.floor(baseTemp - 1 + Math.random() * 5), low: Math.floor(baseTemp - 5 + Math.random() * 5), condition: 'Light Rain' },
      { day: 'Friday', high: Math.floor(baseTemp + 1 + Math.random() * 5), low: Math.floor(baseTemp - 4 + Math.random() * 5), condition: 'Sunny' }
    ]
  };
}

// Helper function to get approximate city from coordinates
function getCityFromCoordinates(lat, lon) {
  // Simple mapping for major cities (this is a fallback when geocoding fails)
  const cities = [
    { name: 'New York, NY', lat: 40.7128, lon: -74.0060, range: 1 },
    { name: 'Los Angeles, CA', lat: 34.0522, lon: -118.2437, range: 1 },
    { name: 'Chicago, IL', lat: 41.8781, lon: -87.6298, range: 1 },
    { name: 'Houston, TX', lat: 29.7604, lon: -95.3698, range: 1 },
    { name: 'Phoenix, AZ', lat: 33.4484, lon: -112.0740, range: 1 },
    { name: 'Philadelphia, PA', lat: 39.9526, lon: -75.1652, range: 1 },
    { name: 'San Antonio, TX', lat: 29.4241, lon: -98.4936, range: 1 },
    { name: 'San Diego, CA', lat: 32.7157, lon: -117.1611, range: 1 },
    { name: 'Dallas, TX', lat: 32.7767, lon: -96.7970, range: 1 },
    { name: 'San Jose, CA', lat: 37.3382, lon: -121.8863, range: 1 },
    { name: 'London, UK', lat: 51.5074, lon: -0.1278, range: 1 },
    { name: 'Paris, France', lat: 48.8566, lon: 2.3522, range: 1 },
    { name: 'Tokyo, Japan', lat: 35.6762, lon: 139.6503, range: 1 },
    { name: 'Sydney, Australia', lat: -33.8688, lon: 151.2093, range: 1 },
    { name: 'Toronto, Canada', lat: 43.6532, lon: -79.3832, range: 1 },
  ];
  
  let closestCity = null;
  let minDistance = Infinity;
  
  for (const city of cities) {
    const distance = Math.sqrt(Math.pow(lat - city.lat, 2) + Math.pow(lon - city.lon, 2));
    if (distance < minDistance && distance < city.range) {
      minDistance = distance;
      closestCity = city.name;
    }
  }
  
  return closestCity || `Location (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
}

// API endpoint for calendar data
app.get('/api/calendar', (req, res) => {
  // Mock calendar data
  const calendarData = {
    events: [
      { id: '1', time: '9:00 AM', title: 'Morning Meditation', color: 'purple' },
      { id: '2', time: '10:30 AM', title: 'Team Meeting', color: 'blue' },
      { id: '3', time: '2:00 PM', title: 'Workout Session', color: 'red' },
      { id: '4', time: '4:00 PM', title: 'Project Review', color: 'yellow' },
      { id: '5', time: '7:00 PM', title: 'Dinner with Family', color: 'green' }
    ]
  };
  
  res.json(calendarData);
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('A client connected', socket.id);
  
  // Send initial welcome message
  socket.emit('update_ui', { type: 'welcome' });

  // Log client information
  const clientInfo = {
    id: socket.id,
    address: socket.handshake.address,
    userAgent: socket.handshake.headers['user-agent'],
    connectedAt: new Date().toISOString()
  };
  console.log('Client details:', clientInfo);

  // Handle custom events
  socket.on('analyze_frame', (data) => {
    console.log('Received frame analysis request from', socket.id);
    
    // In a real application, you would process the frame data here
    // For demo purposes, we'll just echo back with a simulated response
    setTimeout(() => {
      socket.emit('analysis_result', {
        success: true,
        results: {
          dominant_color: 'Navy Blue',
          style_type: 'Smart Casual',
          fit: 'Good',
          recommendations: [
            'Try adding a light scarf for contrast',
            'This would pair well with brown leather accessories',
            'Consider layering with a denim jacket'
          ],
          confidence: 89
        }
      });
    }, 1500);
  });

  // Handle mood analysis requests
  socket.on('analyze_mood', (data) => {
    console.log('Received mood analysis request from', socket.id);
    
    // Simulated response
    setTimeout(() => {
      socket.emit('mood_analysis_result', {
        current_mood: 'Focused',
        energy_level: 'Moderate',
        recommendations: [
          'Take a short walk',
          'Drink some water',
          'Listen to upbeat music'
        ],
        emoji: '😊'
      });
    }, 1000);
  });

  // Handle client requesting to change widget
  socket.on('change_widget', (data) => {
    console.log('Client requested widget change:', data);
    
    // Broadcast to all clients (including sender)
    io.emit('update_ui', data);
  });

  // Handle client requesting weather update
  socket.on('request_weather', (data) => {
    console.log('Client requested weather update with data:', data);
    
    const { lat, lon, city } = data || {};
    let queryParams = '';
    
    if (lat && lon) {
      queryParams = `?lat=${lat}&lon=${lon}`;
    } else if (city) {
      queryParams = `?city=${encodeURIComponent(city)}`;
    }
    
    // Fetch weather data with location parameters
    fetch(`http://localhost:3002/api/weather${queryParams}`)
      .then(response => response.json())
      .then(data => {
        socket.emit('weather_update', data);
      })
      .catch(error => {
        console.error('Error fetching weather data:', error);
        socket.emit('error', { message: 'Failed to fetch weather data' });
      });
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error('Socket error for client', socket.id, ':', error);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('Client disconnected', socket.id);
  });
});

// Start the server
const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`
  ┌───────────────────────────────────────────────┐
  │                                               │
  │   MindSpace Mirror Socket.IO Server           │
  │   Running on port ${PORT}                       │
  │                                               │
  │   API Endpoints:                              │
  │   - http://localhost:${PORT}/                   │
  │   - http://localhost:${PORT}/api/weather        │
  │   - http://localhost:${PORT}/api/calendar       │
  │   - http://localhost:${PORT}/health             │
  │                                               │
  │   Server started at: ${new Date().toISOString()} │
  │                                               │
  └───────────────────────────────────────────────┘
  `);
  
  // Initialize periodic broadcasting (if needed)
  setInterval(() => {
    // Broadcast the current time to all connected clients every minute
    const now = new Date();
    io.emit('server_time', { 
      time: now.toLocaleTimeString(),
      date: now.toLocaleDateString(),
      timestamp: now.getTime()
    });
  }, 60000);
});
