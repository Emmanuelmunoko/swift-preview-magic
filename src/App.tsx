import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Session } from "@supabase/supabase-js";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Scanner from "./pages/Scanner";
import Detector from "./pages/Detector";
import Awareness from "./pages/Awareness";
import Financial from "./pages/Financial";
import Reports from "./pages/Reports";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import PhishingChatbot from "./components/PhishingChatbot";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children, session }: { children: React.ReactNode; session: Session | null }) => {
  if (!session) {
    return <Navigate to="/auth" replace />;
  }
  return <>{children}</>;
};

const App = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/" element={<ProtectedRoute session={session}><Layout><Dashboard /></Layout></ProtectedRoute>} />
            <Route path="/scanner" element={<ProtectedRoute session={session}><Layout><Scanner /></Layout></ProtectedRoute>} />
            <Route path="/detector" element={<ProtectedRoute session={session}><Layout><Detector /></Layout></ProtectedRoute>} />
            <Route path="/awareness" element={<ProtectedRoute session={session}><Layout><Awareness /></Layout></ProtectedRoute>} />
            <Route path="/financial" element={<ProtectedRoute session={session}><Layout><Financial /></Layout></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute session={session}><Layout><Reports /></Layout></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          {session && <PhishingChatbot />}
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
