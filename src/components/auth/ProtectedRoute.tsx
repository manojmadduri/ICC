import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { checkAccess } from '@/lib/access';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { hasLocation, loading: geoLoading, error: geoError } = useGeolocation({ autoCapture: true });
  const { canAccessRoute } = checkAccess(user);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  // Guard routes for regional users
  useEffect(() => {
    if (!loading && user && !canAccessRoute(location.pathname)) {
      navigate('/dashboard', { replace: true });
    }
  }, [loading, user, location.pathname, canAccessRoute, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Enforce location access before allowing app usage
  if (!geoLoading && (!hasLocation || !!geoError)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Alert className="max-w-lg">
          <AlertDescription>
            Location access is required to use this application.
            <span className="block mt-2 text-sm text-muted-foreground">Please enable location services and refresh, or grant permission when prompted.</span>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return <>{children}</>;
};