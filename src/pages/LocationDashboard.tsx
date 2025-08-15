import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LocationMap } from '@/components/geolocation/LocationMap';
import { supabase } from '@/integrations/supabase/client';
import { MapPin, Settings, Eye, EyeOff } from 'lucide-react';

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
  accuracy?: number;
  timestamp?: string;
}

export const LocationDashboard = () => {
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [showMap, setShowMap] = useState(false);
  const [googleMapsApiKey, setGoogleMapsApiKey] = useState<string>('');

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    filterLocations();
  }, [locations, typeFilter, dateFilter]);

  const fetchLocations = async () => {
    try {
      // Fetch complaints with location data
      const { data: complaints, error: complaintsError } = await supabase
        .from('complaints')
        .select('*')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null);

      if (complaintsError) throw complaintsError;

      // Fetch sales visits with location data
      const { data: visits, error: visitsError } = await supabase
        .from('sales_visits')
        .select('*')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null);

      if (visitsError) throw visitsError;

      // Combine and format data
      const formattedComplaints: LocationData[] = (complaints || []).map(complaint => ({
        id: complaint.id,
        latitude: parseFloat(complaint.latitude?.toString() || '0'),
        longitude: parseFloat(complaint.longitude?.toString() || '0'),
        title: `${complaint.complaint_number} - ${complaint.customer_name}`,
        description: complaint.issue_description,
        type: 'complaint' as const,
        date: complaint.complaint_date,
        customer_name: complaint.customer_name,
        status: complaint.status,
        severity: complaint.severity,
        accuracy: complaint.location_accuracy ? parseFloat(complaint.location_accuracy?.toString() || '0') : undefined,
        timestamp: complaint.location_timestamp
      }));

      const formattedVisits: LocationData[] = (visits || []).map(visit => ({
        id: visit.id,
        latitude: parseFloat(visit.latitude?.toString() || '0'),
        longitude: parseFloat(visit.longitude?.toString() || '0'),
        title: `${visit.visit_number} - ${visit.customer_name}`,
        description: visit.notes || visit.outcome,
        type: 'sales_visit' as const,
        date: visit.visit_date,
        customer_name: visit.customer_name,
        status: visit.status,
        accuracy: visit.location_accuracy ? parseFloat(visit.location_accuracy?.toString() || '0') : undefined,
        timestamp: visit.location_timestamp
      }));

      const allLocations = [...formattedComplaints, ...formattedVisits];
      setLocations(allLocations);
    } catch (error) {
      console.error('Error fetching location data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterLocations = () => {
    let filtered = locations;

    if (typeFilter !== 'all') {
      filtered = filtered.filter(location => location.type === typeFilter);
    }

    if (dateFilter) {
      filtered = filtered.filter(location => 
        new Date(location.date) >= new Date(dateFilter)
      );
    }

    setFilteredLocations(filtered);
  };

  const formatAccuracy = (accuracy?: number) => {
    if (!accuracy) return 'Unknown';
    return accuracy < 1000 ? `${Math.round(accuracy)}m` : `${(accuracy / 1000).toFixed(1)}km`;
  };

  const getStatusColor = (status: string, type: 'complaint' | 'sales_visit') => {
    if (type === 'complaint') {
      switch (status) {
        case 'resolved': return 'bg-green-100 text-green-800';
        case 'in_progress': return 'bg-yellow-100 text-yellow-800';
        case 'pending': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    } else {
      switch (status) {
        case 'completed': return 'bg-green-100 text-green-800';
        case 'scheduled': return 'bg-blue-100 text-blue-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate center point for map
  const mapCenter = React.useMemo(() => {
    if (filteredLocations.length === 0) return { lat: 28.6139, lng: 77.2090 }; // Default to Delhi

    const avgLat = filteredLocations.reduce((sum, loc) => sum + loc.latitude, 0) / filteredLocations.length;
    const avgLng = filteredLocations.reduce((sum, loc) => sum + loc.longitude, 0) / filteredLocations.length;
    
    return { lat: avgLat, lng: avgLng };
  }, [filteredLocations]);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary">Location Dashboard</h1>
          <p className="text-muted-foreground">Geo-tagged complaints and sales visits</p>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {filteredLocations.length} locations
          </span>
        </div>
      </div>

      <Tabs defaultValue="list" className="w-full">
        <TabsList>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="map">Map View</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 py-4">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="complaint">Complaints</SelectItem>
              <SelectItem value="sales_visit">Sales Visits</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-48"
            placeholder="Filter by date"
          />

          <Button variant="outline" onClick={() => { setTypeFilter('all'); setDateFilter(''); }}>
            Clear Filters
          </Button>
        </div>

        <TabsContent value="list" className="space-y-4">
          {loading ? (
            <Card>
              <CardContent className="p-6">
                <div className="text-center">Loading locations...</div>
              </CardContent>
            </Card>
          ) : filteredLocations.length === 0 ? (
            <Card>
              <CardContent className="p-6">
                <div className="text-center text-muted-foreground">
                  No geo-tagged records found. Start logging complaints or sales visits to see location data.
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredLocations.map((location) => (
                <Card key={location.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">{location.title}</h3>
                          <Badge 
                            variant="outline" 
                            className={getStatusColor(location.status || '', location.type)}
                          >
                            {location.type === 'complaint' ? 'Complaint' : 'Sales Visit'}
                          </Badge>
                          {location.status && (
                            <Badge variant="secondary">{location.status}</Badge>
                          )}
                          {location.severity && location.type === 'complaint' && (
                            <Badge className={getSeverityColor(location.severity)}>
                              {location.severity}
                            </Badge>
                          )}
                        </div>
                        
                        {location.description && (
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                            {location.description}
                          </p>
                        )}
                        
                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                          <span>📍 {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}</span>
                          <span>📅 {new Date(location.date).toLocaleDateString()}</span>
                          <span>🎯 {formatAccuracy(location.accuracy)}</span>
                          {location.timestamp && (
                            <span>⏰ {new Date(location.timestamp).toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="map" className="space-y-4">
          {!showMap ? (
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    <h3 className="text-lg font-semibold">Configure Google Maps</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    To display the interactive map, please enter your Google Maps API key below.
                  </p>
                  <div className="flex gap-2">
                    <Input
                      type="password"
                      placeholder="Enter Google Maps API Key"
                      value={googleMapsApiKey}
                      onChange={(e) => setGoogleMapsApiKey(e.target.value)}
                      className="flex-1"
                    />
                    <Button 
                      onClick={() => setShowMap(true)}
                      disabled={!googleMapsApiKey.trim()}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Show Map
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Get your API key at <a href="https://console.cloud.google.com/google/maps-apis" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Google Cloud Console</a>
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Interactive Map</CardTitle>
                  <CardDescription>
                    {filteredLocations.length} geo-tagged locations
                  </CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowMap(false)}
                >
                  <EyeOff className="h-4 w-4 mr-2" />
                  Hide Map
                </Button>
              </CardHeader>
              <CardContent>
                <LocationMap
                  locations={filteredLocations}
                  center={mapCenter}
                  zoom={10}
                  height="500px"
                  apiKey={googleMapsApiKey}
                />
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Total Locations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{locations.length}</div>
                <p className="text-xs text-muted-foreground">Geo-tagged records</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Complaints</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">
                  {locations.filter(l => l.type === 'complaint').length}
                </div>
                <p className="text-xs text-muted-foreground">With location data</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Sales Visits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {locations.filter(l => l.type === 'sales_visit').length}
                </div>
                <p className="text-xs text-muted-foreground">With location data</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Location Accuracy Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {['0-50m', '50-200m', '200m-1km', '1km+'].map((range, index) => {
                  let count = 0;
                  const total = locations.filter(l => l.accuracy).length;
                  
                  locations.forEach(location => {
                    if (!location.accuracy) return;
                    const acc = location.accuracy;
                    if (index === 0 && acc <= 50) count++;
                    else if (index === 1 && acc > 50 && acc <= 200) count++;
                    else if (index === 2 && acc > 200 && acc <= 1000) count++;
                    else if (index === 3 && acc > 1000) count++;
                  });

                  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

                  return (
                    <div key={range} className="flex items-center justify-between">
                      <span className="text-sm">{range}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground w-8">{count}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};