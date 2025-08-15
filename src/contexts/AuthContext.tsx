import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  userProfile: any;
  userRole: string | null;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, firstName: string, lastName: string, branchName: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: any }>;
  changePassword: (newPassword: string) => Promise<{ error: any }>;
  updateProfile: (profileData: any) => Promise<{ error: any }>;
  hasPermission: (module: string, action: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<any[]>([]);

  const fetchUserData = async (userId: string) => {
    try {
      const [profileResponse, roleResponse, permissionsResponse] = await Promise.all([
        supabase.from('profiles').select('*').eq('user_id', userId).single(),
        supabase.from('user_roles').select('*').eq('user_id', userId).single(),
        supabase.from('user_permissions').select('*').eq('user_id', userId)
      ]);

      if (profileResponse.data) {
        setUserProfile(profileResponse.data);
      }
      if (roleResponse.data) {
        setUserRole(roleResponse.data.role);
      }
      if (permissionsResponse.data) {
        setPermissions(permissionsResponse.data);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  // Keep JWT metadata (role, region) in sync with management list on sign-in
  const syncClaimsWithManagementList = async (u: User) => {
    try {
      const email = (u.email || '').toLowerCase();
      // Is this a management email?
      const { data: mgmt } = await supabase
        .from('management_emails')
        .select('email')
        .eq('email', email)
        .maybeSingle();

      // Fetch profile to infer a region if user is regional and missing a region
      const { data: profile } = await supabase
        .from('profiles')
        .select('selected_branch, branch_name')
        .eq('user_id', u.id)
        .maybeSingle();

      const desiredRole = mgmt ? 'management' : 'regional';
      const desiredRegion = mgmt ? 'all' : (u.user_metadata?.region || profile?.selected_branch || profile?.branch_name || null);

      // Update token metadata if out of sync
      if (u.user_metadata?.role !== desiredRole || u.user_metadata?.region !== desiredRegion) {
        await supabase.auth.updateUser({
          data: {
            ...u.user_metadata,
            role: desiredRole,
            region: desiredRegion,
          },
        });
      }

      setUserRole(desiredRole);
    } catch (e) {
      console.error('Error syncing JWT claims:', e);
    }
  };

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        
        if (session?.user) {
          setTimeout(() => {
            fetchUserData(session.user.id);
            syncClaimsWithManagementList(session.user);
          }, 0);
        } else {
          setUserProfile(null);
          setUserRole(null);
          setPermissions([]);
        }
      }
    );

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      
      if (session?.user) {
        fetchUserData(session.user.id);
        syncClaimsWithManagementList(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUp = async (email: string, password: string, firstName: string, lastName: string, branchName: string) => {
    const redirectUrl = `${window.location.origin}/`;

    // Determine role/region at signup from management list
    const normalizedEmail = email.toLowerCase();
    let role: 'management' | 'regional' = 'regional';
    let region: string | 'all' | null = branchName || null;
    try {
      const { data: mgmt } = await supabase
        .from('management_emails')
        .select('email')
        .eq('email', normalizedEmail)
        .maybeSingle();
      if (mgmt) {
        role = 'management';
        region = 'all';
      }
    } catch (e) {
      console.warn('Unable to check management_emails during signup; defaulting to regional');
    }
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          first_name: firstName,
          last_name: lastName,
          branch_name: branchName,
          role,
          region,
        }
      }
    });
    return { error };
  };
  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const resetPassword = async (email: string) => {
    const redirectUrl = `${window.location.origin}/auth`;
    
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrl,
    });
    return { error };
  };

  const changePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });
    
    if (!error && user) {
      await supabase.from('profiles')
        .update({ password_changed_at: new Date().toISOString() })
        .eq('user_id', user.id);
    }
    
    return { error };
  };

  const updateProfile = async (profileData: any) => {
    if (!user) return { error: 'Not authenticated' };
    
    const { error } = await supabase
      .from('profiles')
      .update(profileData)
      .eq('user_id', user.id);
    
    if (!error) {
      setUserProfile({ ...userProfile, ...profileData });
    }
    
    return { error };
  };

  const hasPermission = (module: string, action: string): boolean => {
    if (userRole === 'admin') return true;
    
    const permission = permissions.find(p => p.module === module && p.action === action);
    return permission ? permission.allowed : true; // Default to true if no specific permission
  };

  const value = {
    user,
    session,
    loading,
    userProfile,
    userRole,
    signIn,
    signUp,
    signOut,
    resetPassword,
    changePassword,
    updateProfile,
    hasPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};