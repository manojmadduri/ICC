import React from 'react';
import { APIProvider, Map, Marker, InfoWindow } from '@vis.gl/react-google-maps';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, User, FileText } from 'lucide-react';

interface LocationData {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
  type: 'complaint' | 'sales_visit';
  date: string;
  customer_name?: string;
  status?: string;
  severity?: string;
}

interface LocationMapProps {
  locations: LocationData[];
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  apiKey: string;
}

export const LocationMap: React.FC<LocationMapProps> = ({
  locations,
  center = { lat: 28.6139, lng: 77.2090 }, // Default to Delhi, India
  zoom = 10,
  height = "400px",
  apiKey
}) => {
  const [selectedLocation, setSelectedLocation] = React.useState<LocationData | null>(null);

  const getMarkerColor = (location: LocationData) => {
    if (location.type === 'complaint') {
      switch (location.severity) {
        case 'high': return '#ef4444'; // red
        case 'medium': return '#f59e0b'; // orange
        case 'low': return '#10b981'; // green
        default: return '#6b7280'; // gray
      }
    }
    return '#3b82f6'; // blue for sales visits
  };

  const getTypeIcon = (type: string) => {
    return type === 'complaint' ? <FileText className="h-3 w-3" /> : <User className="h-3 w-3" />;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'default';
      case 'in_progress': return 'secondary';
      case 'pending': return 'destructive';
      default: return 'outline';
    }
  };

  if (!apiKey) {
    return (
      <Card className="p-6 text-center" style={{ height }}>
        <div className="flex flex-col items-center justify-center h-full space-y-2">
          <MapPin className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Google Maps API key required to display map
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div style={{ height }} className="rounded-lg overflow-hidden border">
      <APIProvider apiKey={apiKey}>
        <Map
          defaultCenter={center}
          defaultZoom={zoom}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapId="DEMO_MAP_ID"
        >
          {locations.map((location) => (
            <Marker
              key={location.id}
              position={{ lat: location.latitude, lng: location.longitude }}
              onClick={() => setSelectedLocation(location)}
              icon={{
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: getMarkerColor(location),
                fillOpacity: 0.8,
                strokeColor: '#ffffff',
                strokeWeight: 2,
                scale: 8,
              }}
            />
          ))}

          {selectedLocation && (
            <InfoWindow
              position={{ lat: selectedLocation.latitude, lng: selectedLocation.longitude }}
              onCloseClick={() => setSelectedLocation(null)}
            >
              <div className="p-2 max-w-xs">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-sm">{selectedLocation.title}</h3>
                  <div className="flex items-center gap-1">
                    {getTypeIcon(selectedLocation.type)}
                    <Badge variant={selectedLocation.status ? getStatusColor(selectedLocation.status) : "outline"} className="text-xs">
                      {selectedLocation.type === 'complaint' ? 'Complaint' : 'Sales Visit'}
                    </Badge>
                  </div>
                </div>
                
                {selectedLocation.description && (
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                    {selectedLocation.description}
                  </p>
                )}
                
                <div className="space-y-1 text-xs">
                  {selectedLocation.customer_name && (
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      <span>{selectedLocation.customer_name}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(selectedLocation.date).toLocaleDateString()}</span>
                  </div>
                  
                  {selectedLocation.status && (
                    <Badge variant={getStatusColor(selectedLocation.status)} className="text-xs">
                      {selectedLocation.status}
                    </Badge>
                  )}
                </div>
              </div>
            </InfoWindow>
          )}
        </Map>
      </APIProvider>
    </div>
  );
};