import { useState, useEffect } from 'react';

interface GeolocationData {
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  loading: boolean;
  error: string | null;
}

interface GeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
}

const DEFAULT_OPTIONS: GeolocationOptions = {
  enableHighAccuracy: true,
  timeout: 10000, // 10 seconds
  maximumAge: 300000, // 5 minutes
};

/**
 * Custom hook for getting user's geolocation
 */
export const useGeolocation = (options: GeolocationOptions = DEFAULT_OPTIONS): GeolocationData => {
  const [location, setLocation] = useState<GeolocationData>({
    latitude: null,
    longitude: null,
    city: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      setLocation(prev => ({
        ...prev,
        loading: false,
        error: 'Geolocation is not supported by this browser.',
      }));
      return;
    }

    // Get current position
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Try to get city name from coordinates
          const cityName = await getCityName(latitude, longitude);
          
          setLocation({
            latitude,
            longitude,
            city: cityName,
            loading: false,
            error: null,
          });
        } catch (error) {
          // Even if city lookup fails, we still have coordinates
          setLocation({
            latitude,
            longitude,
            city: null,
            loading: false,
            error: null,
          });
        }
      },
      (error) => {
        let errorMessage = 'Unable to retrieve location.';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        
        setLocation(prev => ({
          ...prev,
          loading: false,
          error: errorMessage,
        }));
      },
      options
    );
  }, []);

  return location;
};

/**
 * Get city name from coordinates using a reverse geocoding service
 */
async function getCityName(latitude: number, longitude: number): Promise<string | null> {
  try {
    // Using OpenStreetMap's Nominatim service (free, no API key required)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'MindSpace-Mirror-App',
        },
      }
    );
    
    if (!response.ok) {
      throw new Error('Geocoding request failed');
    }
    
    const data = await response.json();
    
    if (data && data.address) {
      const { city, town, village, county, state, country } = data.address;
      const locationName = city || town || village || county;
      
      if (locationName && state) {
        return `${locationName}, ${state}`;
      } else if (locationName && country) {
        return `${locationName}, ${country}`;
      } else if (locationName) {
        return locationName;
      }
    }
    
    return null;
  } catch (error) {
    console.warn('Failed to get city name from coordinates:', error);
    return null;
  }
}

/**
 * Request location permission and get current location
 */
export const requestLocation = (): Promise<GeolocationData> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          const city = await getCityName(latitude, longitude);
          resolve({
            latitude,
            longitude,
            city,
            loading: false,
            error: null,
          });
        } catch (error) {
          resolve({
            latitude,
            longitude,
            city: null,
            loading: false,
            error: null,
          });
        }
      },
      (error) => {
        let errorMessage = 'Unable to retrieve location.';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        
        reject(new Error(errorMessage));
      },
      DEFAULT_OPTIONS
    );
  });
};
