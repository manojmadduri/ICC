// Centralized access helpers based on JWT user metadata
// Role and region are expected in user.user_metadata.role and user.user_metadata.region

import type { User } from '@supabase/supabase-js';

export type AccessRole = 'management' | 'regional' | undefined;
export interface AccessClaims {
  role: AccessRole;
  region?: string;
}

export const getClaims = (user: User | null | undefined): AccessClaims => {
  const role = (user?.user_metadata?.role as AccessRole) || undefined;
  const region = (user?.user_metadata?.region as string) || undefined;

  // Backward compatibility: treat ICC MANAGEMENT as management
  if (!role && (region?.toUpperCase() === 'ICC MANAGEMENT')) {
    return { role: 'management', region: 'all' };
  }

  return { role, region };
};

export const checkAccess = (user: User | null | undefined) => {
  const { role, region } = getClaims(user);
  const isManagement = role === 'management';
  const isRegional = role === 'regional';

  const allowedRoutes = isManagement
    ? ['*'] // everything
    : isRegional
      ? ['/', '/dashboard', '/complaints', '/sales/new']
      : [];

  const canAccessRoute = (pathname: string) => {
    if (isManagement) return true;
    if (isRegional) return (
      pathname === '/' ||
      pathname === '/dashboard' ||
      pathname === '/complaints' ||
      pathname.startsWith('/complaints/') ||
      pathname === '/sales/new' ||
      pathname.startsWith('/sales/new')
    );
    return false;
  };

  return { role, region, isManagement, isRegional, allowedRoutes, canAccessRoute };
};

// Map table names to the column that stores region/branch
const regionColumnByTable: Record<string, string> = {
  customers: 'region_code',
  sales_visits: 'region_code',
  complaints: 'region_code',
  car_documents: 'branch_name', // not present; policies use join, helper not used for this
};

// Add region filter to a base query for regional users
export const addRegionFilter = (
  table: string,
  query: any,
  claims: AccessClaims
) => {
  if (claims.role === 'management') return query;
  if (claims.role === 'regional' && claims.region) {
    const col = regionColumnByTable[table];
    if (col && typeof query.eq === 'function') {
      const normalize = (r?: string) => {
        if (!r) return r;
        let s = r.toString().trim().toUpperCase().replace(/\s+/g, ' ');
        if (!s.endsWith(' BRANCH')) s = `${s} BRANCH`;
        return s;
      };
      return query.eq(col, normalize(claims.region));
    }
  }
  return query;
};
