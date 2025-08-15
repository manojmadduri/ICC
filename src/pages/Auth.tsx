import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Loader2, LogIn, UserPlus, KeyRound } from 'lucide-react';
import { CardingMachineImage } from '@/components/illustrations/CardingMachineImage';
import { toast } from '@/hooks/use-toast';

export const Auth = () => {
  const { signIn, signUp, resetPassword, changePassword, user, loading } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('signin');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetMethod, setResetMethod] = useState<'email' | 'phone'>('email');
  const [resetPhone, setResetPhone] = useState('');
  const [isRecovery, setIsRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // SEO for Auth page
  useEffect(() => {
    document.title = 'Login | ICC Portal';
    const metaDesc = document.querySelector("meta[name='description']");
    const description = 'Secure login to ICC Portal. Sign in, create account, or reset your password.';
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    } else {
      const m = document.createElement('meta');
      m.name = 'description';
      m.content = description;
      document.head.appendChild(m);
    }
  }, []);

  // Detect password recovery from Supabase email link
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash || '';
      if (hash.includes('type=recovery')) {
        setIsRecovery(true);
        setActiveTab('reset');
      }
    }
  }, []);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  // Sign In Form
  const [signInData, setSignInData] = useState({
    email: '',
    password: '',
  });

  // Sign Up Form
  const [signUpData, setSignUpData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    branchName: '',
  });

  // Branch options (alphabetical)
  const branchOptions = [
    'Ahmedabad Branch',
    'Coimbatore Branch',
    'Guntur Branch',
    'ICC Management',
    'Kohlapur Branch',
    'Ludhiana Branch',
    'Madurai Branch',
    'Mumbai Branch',
    'Panipat Branch',
    'SEA Branch',
    'Turkey Branch',
  ];

  // Reset Password Form
  const [resetEmail, setResetEmail] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const { error } = await signIn(signInData.email, signInData.password);
    
    if (error) {
      setError(error.message);
      toast({ variant: 'destructive', description: error.message });
    }
    
    setIsLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    if (signUpData.password !== signUpData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (signUpData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setIsLoading(false);
      return;
    }

    if (!signUpData.branchName) {
      setError('Please select your Region');
      setIsLoading(false);
      return;
    }

    const { error } = await signUp(
      signUpData.email,
      signUpData.password,
      signUpData.firstName,
      signUpData.lastName,
      signUpData.branchName
    );
    
    if (error) {
      setError(error.message);
      toast({ variant: 'destructive', description: error.message });
    } else {
      setSuccess('Account created successfully! Please check your email to verify your account.');
      toast({ description: 'Account created successfully! Please check your email to verify your account.' });
    }
    
    setIsLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    const { error } = await resetPassword(resetEmail);
    
    if (error) {
      setError(error.message);
      toast({ variant: 'destructive', description: error.message });
    } else {
      setSuccess('Reset link sent to your email.');
      toast({ description: 'Reset link sent to your email.' });
      setForgotOpen(false);
    }
    
    setIsLoading(false);
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      setIsLoading(false);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    const { error } = await changePassword(newPassword);
    if (error) {
      setError(error.message);
      toast({ variant: 'destructive', description: error.message });
    } else {
      setSuccess('Password updated. You can now sign in.');
      toast({ description: 'Password updated. You can now sign in.' });
      setIsRecovery(false);
      setActiveTab('signin');
    }
    setIsLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center gradient-welcome p-4 auth-page">
      <Card className="w-full max-w-5xl welcome-card shadow-welcome overflow-hidden">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-foreground">Sign in to ICC Portal</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
            <div className="grid md:grid-cols-2 items-stretch md:min-h-[520px]">
              <div className="p-8 md:p-10 auth-panel rounded-md h-full">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="flex w-fit gap-2 bg-transparent p-0">
                    <TabsTrigger value="signin" className="welcome-button flex items-center gap-2 h-9 px-4 text-primary-foreground">
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </TabsTrigger>
                    <TabsTrigger value="signup" className="welcome-button flex items-center gap-2 h-9 px-4 text-primary-foreground">
                      <UserPlus className="h-4 w-4" />
                      Sign Up
                    </TabsTrigger>
                    <TabsTrigger value="reset" className="welcome-button flex items-center gap-2 h-9 px-4 text-primary-foreground">
                      <KeyRound className="h-4 w-4" />
                      Reset
                    </TabsTrigger>
                  </TabsList>

                <TabsContent value="signin" className="space-y-4 mt-6">
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div className="space-y-4">
                      <div className="relative">
                        <Input
                          id="signin-email"
                          type="email"
                          placeholder=" "
                          className="peer"
                          value={signInData.email}
                          onChange={(e) => setSignInData({ ...signInData, email: e.target.value })}
                          required
                          disabled={isLoading}
                        />
                        <Label htmlFor="signin-email" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                          peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                          peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">Email</Label>
                      </div>
                      <div className="relative">
                        <Input
                          id="signin-password"
                          type="password"
                          placeholder=" "
                          className="peer"
                          value={signInData.password}
                          onChange={(e) => setSignInData({ ...signInData, password: e.target.value })}
                          required
                          disabled={isLoading}
                        />
                        <Label htmlFor="signin-password" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                          peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                          peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">Password</Label>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button type="button" variant="link" className="px-0 text-sm" onClick={() => setForgotOpen(true)}>
                        Forgot password?
                      </Button>
                    </div>
                    <Button type="submit" className="w-full welcome-button gap-2" disabled={isLoading}>
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <LogIn className="h-4 w-4" />
                          <span>Sign In</span>
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup" className="space-y-4 mt-6">
                  <form onSubmit={handleSignUp} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <Input
                          id="first-name"
                          placeholder={signUpData.firstName ? '' : ' '}
                          className="peer"
                          value={signUpData.firstName}
                          onChange={(e) => setSignUpData({ ...signUpData, firstName: e.target.value })}
                          required
                          disabled={isLoading}
                        />
                        <Label htmlFor="first-name" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                          peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                          peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">First Name</Label>
                      </div>
                      <div className="relative">
                        <Input
                          id="last-name"
                          placeholder={signUpData.lastName ? '' : ' '}
                          className="peer"
                          value={signUpData.lastName}
                          onChange={(e) => setSignUpData({ ...signUpData, lastName: e.target.value })}
                          required
                          disabled={isLoading}
                        />
                        <Label htmlFor="last-name" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                          peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                          peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">Last Name</Label>
                      </div>
                      </div>
      <div className="space-y-1">
        <Label htmlFor="branch-name" className="text-sm text-muted-foreground">Region</Label>
        <Select
          value={signUpData.branchName}
          onValueChange={(value) => setSignUpData({ ...signUpData, branchName: value })}
        >
          <SelectTrigger id="branch-name">
            <SelectValue placeholder="Select region" />
          </SelectTrigger>
          <SelectContent>
            {branchOptions.map((b) => (
              <SelectItem key={b} value={b}>{b}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
                      <div className="relative">
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder=" "
                        className="peer"
                        value={signUpData.email}
                        onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                        required
                        disabled={isLoading}
                      />
                      <Label htmlFor="signup-email" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                        peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                        peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">Email</Label>
                    </div>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type="password"
                        placeholder=" "
                        className="peer"
                        value={signUpData.password}
                        onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                        required
                        disabled={isLoading}
                        minLength={6}
                      />
                      <Label htmlFor="signup-password" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                        peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                        peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">Password</Label>
                    </div>
                    <div className="relative">
                      <Input
                        id="confirm-password"
                        type="password"
                        placeholder=" "
                        className="peer"
                        value={signUpData.confirmPassword}
                        onChange={(e) => setSignUpData({ ...signUpData, confirmPassword: e.target.value })}
                        required
                        disabled={isLoading}
                        minLength={6}
                      />
                      <Label htmlFor="confirm-password" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                        peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                        peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">Confirm Password</Label>
                    </div>
                    <Button type="submit" className="w-full welcome-button" disabled={isLoading}>
                      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Account'}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="reset" className="space-y-4 mt-6">
                  {isRecovery ? (
                    <form onSubmit={handleRecoverySubmit} className="space-y-4">
                      <div className="relative">
                        <Input
                          id="new-password"
                          type="password"
                          placeholder=" "
                          className="peer"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          disabled={isLoading}
                          minLength={6}
                        />
                        <Label htmlFor="new-password" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                          peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                          peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">New Password</Label>
                      </div>
                      <div className="relative">
                        <Input
                          id="confirm-new-password"
                          type="password"
                          placeholder=" "
                          className="peer"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          required
                          disabled={isLoading}
                          minLength={6}
                        />
                        <Label htmlFor="confirm-new-password" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                          peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                          peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">Confirm New Password</Label>
                      </div>
                      <Button type="submit" className="w-full welcome-button" disabled={isLoading}>
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Set New Password'}
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={handleResetPassword} className="space-y-4">
                      <div className="relative">
                        <Input
                          id="reset-email"
                          type="email"
                          placeholder=" "
                          className="peer"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          required
                          disabled={isLoading}
                        />
                        <Label htmlFor="reset-email" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                          peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                          peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">Email</Label>
                      </div>
                      <Button type="submit" className="w-full welcome-button" disabled={isLoading}>
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send Reset Email'}
                      </Button>
                    </form>
                  )}
                </TabsContent>
              </Tabs>

              <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Forgot password?</DialogTitle>
                    <DialogDescription>
                      Enter your registered email. We will send you a secure reset link.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="relative">
                    <Input
                      id="dialog-reset-email"
                      type="email"
                      placeholder=" "
                      className="peer"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                    <Label htmlFor="dialog-reset-email" className="absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 pointer-events-none
                      peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-muted-foreground
                      peer-focus:top-1.5 peer-focus:text-foreground peer-focus:text-xs peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-foreground peer-[&:not(:placeholder-shown)]:text-xs">Email</Label>
                  </div>
                  <p className="text-xs text-muted-foreground">Phone OTP will be available once SMS auth is enabled.</p>
                  <DialogFooter>
                    <Button variant="secondary" onClick={() => setForgotOpen(false)} disabled={isLoading}>Cancel</Button>
                    <Button className="welcome-button" onClick={(e) => { e.preventDefault(); handleResetPassword(e as any); }} disabled={isLoading}>
                      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send Reset Link'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
              <aside className="block order-2 md:order-none relative h-full md:self-stretch mt-6 md:mt-0 auth-panel p-4 md:p-6 rounded-md">
                <CardingMachineImage />
              </aside>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};