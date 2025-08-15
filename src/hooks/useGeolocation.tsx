import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface GeolocationData {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  timestamp: Date | null;
  error: string | null;
  loading: boolean;
}

interface GeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  watchPosition?: boolean;
  autoCapture?: boolean;
}

export const useGeolocation = (options: GeolocationOptions = {}) => {
  const [geolocation, setGeolocation] = useState<GeolocationData>({
    latitude: null,
    longitude: null,
    accuracy: null,
    timestamp: null,
    error: null,
    loading: false,
  });

  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 60000,
    watchPosition = false,
    autoCapture = false,
  } = options;

  const captureLocation = () => {
    if (!navigator.geolocation) {
      const error = 'Geolocation is not supported by this browser';
      setGeolocation(prev => ({ ...prev, error, loading: false }));
      toast.error('Location access not supported');
      return;
    }

    setGeolocation(prev => ({ ...prev, loading: true, error: null }));

    const successCallback = (position: GeolocationPosition) => {
      const { latitude, longitude, accuracy } = position.coords;
      const timestamp = new Date(position.timestamp);
      
      setGeolocation({
        latitude,
        longitude,
        accuracy,
        timestamp,
        error: null,
        loading: false,
      });
      
      toast.success('Location captured successfully');
    };

    const errorCallback = (error: GeolocationPositionError) => {
      let errorMessage = 'Unable to capture location';
      
      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMessage = 'Location access denied by user';
          break;
        case error.POSITION_UNAVAILABLE:
          errorMessage = 'Location information unavailable';
          break;
        case error.TIMEOUT:
          errorMessage = 'Location request timed out';
          break;
        default:
          errorMessage = 'An unknown error occurred';
          break;
      }

      setGeolocation(prev => ({
        ...prev,
        error: errorMessage,
        loading: false,
      }));
      
      toast.error(errorMessage);
    };

    const geoOptions: PositionOptions = {
      enableHighAccuracy,
      timeout,
      maximumAge,
    };

    if (watchPosition) {
      const watchId = navigator.geolocation.watchPosition(
        successCallback,
        errorCallback,
        geoOptions
      );
      
      return () => navigator.geolocation.clearWatch(watchId);
    } else {
      navigator.geolocation.getCurrentPosition(
        successCallback,
        errorCallback,
        geoOptions
      );
    }
  };

  useEffect(() => {
    if (autoCapture) {
      captureLocation();
    }
  }, [autoCapture]);

  const resetLocation = () => {
    setGeolocation({
      latitude: null,
      longitude: null,
      accuracy: null,
      timestamp: null,
      error: null,
      loading: false,
    });
  };

  return {
    ...geolocation,
    captureLocation,
    resetLocation,
    hasLocation: geolocation.latitude !== null && geolocation.longitude !== null,
  };
};