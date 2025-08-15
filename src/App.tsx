import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, useLocation } from "react-router-dom";
import "./i18n/config"; // Initialize i18n
import { Navbar } from "./components/layout/Navbar";
import { Dashboard } from "./pages/Dashboard";
import { Complaints } from "./pages/Complaints";
import { Sales } from "./pages/Sales";
import { Settings } from "./pages/Settings";
import { NewSalesVisit } from "./pages/NewSalesVisit";
import { LocationDashboard } from "./pages/LocationDashboard";
import { UserManagement } from "./pages/UserManagement";
import { RTLProvider } from "./components/i18n/RTLProvider";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { Auth } from "./pages/Auth";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CustomerImport from "./pages/CustomerImport";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RTLProvider>
          <TooltipProvider>
          <Toaster />
          <Sonner />
            <div className="min-h-screen bg-background">
              <AppContent />
            </div>
        </TooltipProvider>
        </RTLProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function AppContent() {
  return (
    <>
      <Navbar />
      <Routes>
                <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/complaints" element={<ProtectedRoute><Complaints /></ProtectedRoute>} />
                <Route path="/sales" element={<ProtectedRoute><Sales /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/users" element={<ProtectedRoute><UserManagement /></ProtectedRoute>} />
                <Route path="/locations" element={<ProtectedRoute><LocationDashboard /></ProtectedRoute>} />
                <Route path="/sales/new" element={<ProtectedRoute><NewSalesVisit /></ProtectedRoute>} />
                <Route path="/customer-import" element={<ProtectedRoute><CustomerImport /></ProtectedRoute>} />
                <Route path="/auth" element={<Auth />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
    </>
  );
}

export default App;
