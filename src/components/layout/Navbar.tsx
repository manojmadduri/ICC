import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Menu, X, Bell, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { LanguageSelector } from "@/components/i18n/LanguageSelector";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/contexts/AuthContext";
const ICC_LOGO = "/lovable-uploads/f079b9f9-9f8e-471d-9331-dec8a6292f21.png";
import { checkAccess } from "@/lib/access";

interface Notification {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export const Navbar = () => {
  const { t, isRTL } = useTranslation();
  const { user, userRole, signOut } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const { isManagement, isRegional } = checkAccess(user);


  // Get user's first name initial
  const getUserInitial = () => {
    if (user?.user_metadata?.first_name) {
      return user.user_metadata.first_name.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  // All hooks must be called before any conditional returns
  useEffect(() => {
    const handleCIRNotification = (event: CustomEvent) => {
      const newNotification: Notification = {
        id: Date.now().toString(),
        type: event.detail.type,
        message: event.detail.message,
        timestamp: event.detail.timestamp,
        read: false
      };
      setNotifications(prev => [newNotification, ...prev]);
    };

    const handleCARNotification = (event: CustomEvent) => {
      const newNotification: Notification = {
        id: Date.now().toString(),
        type: event.detail.type,
        message: event.detail.message,
        timestamp: event.detail.timestamp,
        read: false
      };
      setNotifications(prev => [newNotification, ...prev]);
    };

    window.addEventListener('cir-notification', handleCIRNotification as EventListener);
    window.addEventListener('car-notification', handleCARNotification as EventListener);

    return () => {
      window.removeEventListener('cir-notification', handleCIRNotification as EventListener);
      window.removeEventListener('car-notification', handleCARNotification as EventListener);
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
  };

  // Show only language selector if not authenticated and not on auth page
  if (!user) {
    return (
      <nav className="bg-white border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link to="/" className="flex items-center space-x-3">
                <img 
                  src={ICC_LOGO} 
                  alt="ICC Logo" 
                  className="h-10 w-auto"
                />
                <div className="flex flex-col">
                  <span className="text-xl font-bold text-foreground">ICC Fabric</span>
                  <span className="text-xs text-muted-foreground hidden sm:block">
                    Unified Management System
                  </span>
                </div>
              </Link>
            </div>
            <div className="flex items-center">
              <LanguageSelector variant="dropdown" size="sm" />
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left side - Logo and Title */}
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-3">
              <img 
                src={ICC_LOGO} 
                alt="ICC Logo" 
                className="h-10 w-auto"
              />
              <div className="flex flex-col">
                <span className="text-xl font-bold text-foreground">ICC Fabric</span>
                <span className="text-xs text-muted-foreground hidden sm:block">
                  Unified Management System
                </span>
              </div>
            </Link>
          </div>

          {/* Center - Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {isManagement ? (
              <>
                <Link
                  to="/dashboard"
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive("/dashboard")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:text-primary"
                  }`}
                >
                  {t('navigation.dashboard')}
                </Link>
                
                <NotificationBell />
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className="flex items-center space-x-1 text-sm font-medium"
                    >
                      <span>{t('navigation.modules', 'Modules')}</span>
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-background border border-border">
                    <DropdownMenuItem asChild>
                      <Link 
                        to="/complaints" 
                        className={`w-full cursor-pointer ${
                          isActive("/complaints") ? "bg-primary/10 text-primary" : ""
                        }`}
                      >
                        {t('navigation.complaints')}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link 
                        to="/sales" 
                        className={`w-full cursor-pointer ${
                          isActive("/sales") ? "bg-primary/10 text-primary" : ""
                        }`}
                      >
                         {t('navigation.sales')}
                       </Link>
                     </DropdownMenuItem>
                     {userRole === 'admin' && (
                       <DropdownMenuItem asChild>
                         <Link 
                           to="/users" 
                           className={`w-full cursor-pointer ${
                             isActive("/users") ? "bg-primary/10 text-primary" : ""
                           }`}
                         >
                           User Management
                         </Link>
                       </DropdownMenuItem>
                     )}
                   </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link
                  to="/dashboard"
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive("/dashboard")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:text-primary"
                  }`}
                >
                  {t('navigation.dashboard')}
                </Link>
                <Link
                  to="/complaints"
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive("/complaints")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:text-primary"
                  }`}
                >
                  {t('navigation.complaints')}
                </Link>
                <Link
                  to="/sales/new"
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive("/sales/new")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:text-primary"
                  }`}
                >
                  CCR
                </Link>
              </>
            )}
          </div>

          {/* Right side - User Actions */}
          <div className={`flex items-center ${isRTL ? 'space-x-reverse' : ''} space-x-3`}>
            <LanguageSelector variant="dropdown" size="sm" />
            
            {/* User Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="hidden sm:flex h-8 w-8 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {getUserInitial()}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-48 bg-background border border-border" align="end">
                <DropdownMenuItem asChild>
                  <Link to="/settings" className="w-full cursor-pointer flex items-center space-x-2">
                    <Settings className="h-4 w-4" />
                    <span>{t('navigation.settings', 'Settings')}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleSignOut}
                  className="w-full cursor-pointer flex items-center space-x-2 text-destructive focus:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4">
            <div className="flex flex-col space-y-2">
{(isManagement || isRegional) && (
  <Link
    to="/dashboard"
    className={`px-3 py-2 text-sm font-medium rounded-md ${
      isActive("/dashboard")
        ? "bg-primary text-primary-foreground"
        : "text-foreground hover:bg-accent"
    }`}
    onClick={() => setIsMobileMenuOpen(false)}
  >
    Dashboard
  </Link>
)}
{(isManagement || isRegional) && (
  <Link
    to="/complaints"
    className={`px-3 py-2 text-sm font-medium rounded-md ${
      isActive("/complaints")
        ? "bg-primary text-primary-foreground"
        : "text-foreground hover:bg-accent"
    }`}
    onClick={() => setIsMobileMenuOpen(false)}
  >
    Customer Complaints
  </Link>
)}
{isRegional && (
  <Link
    to="/sales/new"
    className={`px-3 py-2 text-sm font-medium rounded-md ${
      isActive("/sales/new")
        ? "bg-primary text-primary-foreground"
        : "text-foreground hover:bg-accent"
    }`}
    onClick={() => setIsMobileMenuOpen(false)}
  >
    CCR
  </Link>
)}
{isManagement && (
  <Link
    to="/sales"
    className={`px-3 py-2 text-sm font-medium rounded-md ${
      isActive("/sales")
        ? "bg-primary text-primary-foreground"
        : "text-foreground hover:bg-accent"
    }`}
    onClick={() => setIsMobileMenuOpen(false)}
  >
    Sales Visit Reports
  </Link>
)}
              {userRole === 'admin' && (
                <Link
                  to="/users"
                  className={`px-3 py-2 text-sm font-medium rounded-md ${
                    isActive("/users")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  User Management
                </Link>
              )}
              <Button
                variant="outline" 
                size="sm" 
                className="mx-3 mt-2 self-start flex items-center space-x-2"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};