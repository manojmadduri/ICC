import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield } from 'lucide-react';

interface PermissionGuardProps {
  children: React.ReactNode;
  module?: string;
  action?: string;
  roles?: string[];
  fallback?: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({ 
  children, 
  module, 
  action, 
  roles, 
  fallback 
}) => {
  const { userRole, hasPermission } = useAuth();

  // Check role-based access
  if (roles && userRole && !roles.includes(userRole)) {
    return fallback || (
      <Alert className="border-destructive/50 text-destructive">
        <Shield className="h-4 w-4" />
        <AlertDescription>
          You don't have permission to access this section.
        </AlertDescription>
      </Alert>
    );
  }

  // Check module and action permissions
  if (module && action && !hasPermission(module, action)) {
    return fallback || (
      <Alert className="border-destructive/50 text-destructive">
        <Shield className="h-4 w-4" />
        <AlertDescription>
          You don't have permission to perform this action.
        </AlertDescription>
      </Alert>
    );
  }

  return <>{children}</>;
};