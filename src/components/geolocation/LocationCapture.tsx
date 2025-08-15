import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Loader2, RefreshCw } from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';

interface LocationCaptureProps {
  onLocationChange?: (location: {
    latitude: number | null;
    longitude: number | null;
    accuracy: number | null;
    timestamp: Date | null;
  }) => void;
  autoCapture?: boolean;
  showDetails?: boolean;
  className?: string;
}

export const LocationCapture: React.FC<LocationCaptureProps> = ({
  onLocationChange,
  autoCapture = false,
  showDetails = false,
  className = "",
}) => {
  const { latitude, longitude, accuracy, timestamp, error, loading, captureLocation, resetLocation, hasLocation } = useGeolocation({
    autoCapture,
    enableHighAccuracy: true,
    timeout: 15000,
  });

  React.useEffect(() => {
    if (onLocationChange) {
      onLocationChange({ latitude, longitude, accuracy, timestamp });
    }
  }, [latitude, longitude, accuracy, timestamp, onLocationChange]);

  const formatAccuracy = (acc: number | null) => {
    if (acc === null) return 'Unknown';
    return acc < 1000 ? `${Math.round(acc)}m` : `${(acc / 1000).toFixed(1)}km`;
  };

  const formatCoordinate = (coord: number | null, precision = 6) => {
    return coord ? coord.toFixed(precision) : 'N/A';
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Location</span>
          {hasLocation && (
            <Badge variant="secondary" className="text-xs">
              Captured
            </Badge>
          )}
        </div>
        
        <div className="flex gap-2">
          {hasLocation && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetLocation}
              className="text-xs"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Reset
            </Button>
          )}
          
          <Button
            type="button"
            variant={hasLocation ? "secondary" : "default"}
            size="sm"
            onClick={captureLocation}
            disabled={loading}
            className="text-xs"
          >
            {loading ? (
              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
            ) : (
              <MapPin className="h-3 w-3 mr-1" />
            )}
            {loading ? 'Capturing...' : hasLocation ? 'Recapture' : 'Capture Location'}
          </Button>
        </div>
      </div>

      {error && (
        <div className="text-xs text-destructive bg-destructive/10 p-2 rounded">
          {error}
        </div>
      )}

      {showDetails && hasLocation && (
        <div className="text-xs text-muted-foreground space-y-1 bg-muted/30 p-2 rounded">
          <div>Latitude: {formatCoordinate(latitude)}</div>
          <div>Longitude: {formatCoordinate(longitude)}</div>
          <div>Accuracy: {formatAccuracy(accuracy)}</div>
          {timestamp && (
            <div>Captured: {timestamp.toLocaleString()}</div>
          )}
        </div>
      )}
    </div>
  );
};